const express = require('express')
const router = express.Router();

// validation function
const { validateEmail, validateUsername, isValidEmail, validatePassword } = require('../lib/validation.js');
const { createAdminClient } = require('../lib/supabaseClient');

const isProduction = process.env.NODE_ENV === 'production';

router.get('/me', async (req, res) => {
    console.log('GET current user');

    try {
        const accessToken = req.cookies.access_token;
        const refreshToken = req.cookies.refresh_token;

        if (!accessToken || !refreshToken) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        // using access token
        let { data, error } = await req.supabase.auth.getUser(accessToken);

        // If access token expired -> refresh
        if (error) {
            console.log('update access token')
            const { data: refreshData, error: refreshError } =
                await req.supabase.auth.refreshSession({
                    refresh_token: refreshToken
                });

            if (refreshError) {
                return res.status(401).json({ message: "Session expired" });
            }

            //  Save new tokens
            res.cookie("access_token", refreshData.session.access_token, {
                httpOnly: true,
                sameSite: "none",
                secure: isProduction, // true in production, false in development
            });

            res.cookie("refresh_token", refreshData.session.refresh_token, {
                httpOnly: true,
                sameSite: "none",
                secure: isProduction, // true in production, false in development
            });

            // Retry user fetch
            data = await req.supabase.auth.getUser(
                refreshData.session.access_token
            );

            return res.json(data.data.user);
        }

        return res.json(data.user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
});

router.post('/login', async (req, res) => {
    console.log('POST login user')
    try {
        const { email, password } = req.body
        const remember_me = req.body.remember_me === 'true'

        // Input validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // email validation
        if (!isValidEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email"
            });
        }

        // check user login
        const { data, error } = await req.supabase.auth.signInWithPassword({
            email,
            password
        })

        // login error 
        if (error) {
            console.error('Login error:', error.message);
            return res.status(401).json({
                success: false,
                message: error.message || "Invalid email or password"
            });
        }

        // set tokens to cookies
        res.cookie("access_token", data.session.access_token, {
            httpOnly: true,
            sameSite: "none",
            secure: isProduction, // true in production, false in development
            maxAge: remember_me ? 7 * 24 * 60 * 60 * 1000 : undefined
        });

        res.cookie("refresh_token", data.session.refresh_token, {
            httpOnly: true,
            sameSite: "none",
            secure: isProduction, // true in production, false in development
            maxAge: 7 * 24 * 60 * 60 * 1000 // refresh tokens should be long-lived
        });

        // login successful
        return res.json({
            success: true,
            message: "Login successful",
            user: data.user
        });

    } catch (error) {
        console.error('Login failed:', error);
        res.status(500).json({
            success: false,
            message: "An error occurred during login",
        });
    }

})


router.post('/signup', async (req, res) => {
    console.log('POST signup user')
    try {
        const { username, email, password } = req.body

        // Input validation
        if (!username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Username, Email and password are required"
            });
        }

        // Individual field validation
        const usernameError = validateUsername(username);
        if (usernameError) {
            return res.status(400).json({
                success: false,
                message: usernameError,
                field: "username"
            });
        }

        const emailError = validateEmail(email);
        if (emailError) {
            return res.status(400).json({
                success: false,
                message: emailError,
                field: "email"
            });
        }

        const passwordError = validatePassword(password);
        if (passwordError) {
            return res.status(400).json({
                success: false,
                message: passwordError,
                field: "password"
            });
        }

        // Check if user already exists
        const { data: existingUsername, error: checkError } = await req.supabase
            .from('user_info')
            .select('username')
            .eq('username', username)
            .single();

        if (existingUsername) {
            if (existingUsername.username === username) {
                return res.status(409).json({
                    success: false,
                    message: "Username already taken",
                    field: "username"
                });
            }
        }

        // Create user in Supabase Auth
        const { data: authData, error: authError } = await req.supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    username: username.trim()
                }
            }
        });

        if (authError) {
            return res.status(400).json({
                success: false,
                message: authError.message || "Failed to create account"
            });
        }

        // Signup successful
        return res.status(201).json({
            success: true,
            message: "Account created. Check your email to confirm."
        });

    } catch (error) {
        console.error('Signup failed:', error);
        res.status(500).json({
            success: false,
            message: "An error occurred during signup"
        });
    }
})

router.post('/logout', async (req, res) => {
    console.log('POST logout user')
    try {
        const token = req.cookies?.access_token;

        // End the session that belongs to this token (this device only)
        if (token) {
            const { error } = await createAdminClient().auth.admin.signOut(token, 'local');
            if (error) console.error('Supabase signOut error:', error.message);
        }

        // Clear the cookie
        res.clearCookie('access_token', {
            httpOnly: true,
            sameSite: "none",
            secure: isProduction, // true in production, false in development
        });

        res.clearCookie('refresh_token', {
            httpOnly: true,
            sameSite: "none",
            secure: isProduction, // true in production, false in development
        });

        return res.json({ success: true, message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({ success: false, message: "Logout failed" });
    }
})

const auth = require('../middlewares/auth.middleware.js')
const multer = require('multer');
const upload = multer()

router.patch('/update-credentials', auth, upload.none(), async (req, res) => {
    console.log('PATCH user credentials')
    const newPassword = req.body?.password;
    const newEmail = req.body?.email;

    if (!newEmail && !newPassword) {
        return res.status(400).json({
            success: false,
            message: 'Please provide either email or password to update'
        })
    }

    const updatedUserCred = {}

    // email validation
    if (newEmail && newEmail.trim() !== '') {
        if (!isValidEmail(newEmail)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email"
            });
        }
        updatedUserCred.email = newEmail
    }

    // check email validation
    if (newPassword && newPassword.trim() !== '') {
        const checkPassword = validatePassword(newPassword)
        if (checkPassword) {
            return res.status(400).json({
                success: false,
                message: checkPassword
            })
        }
        updatedUserCred.password = newPassword
    }

    try {
        const { data, error } = await req.supabaseAdmin
            .auth.admin
            .updateUserById(req.user.userAuthId, updatedUserCred)

        if (error) throw error;

        res.clearCookie('access_token');
        res.clearCookie('refresh_token');
        return res.json({ success: true, message: 'successfully changed' });

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: 'Failed to update account',
            error
        });
    }
})

module.exports = router