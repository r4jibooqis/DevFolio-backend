const express = require('express')
const router = express.Router();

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
        const isValidEmail = require('../lib/validation.js');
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
                message: "Invalid email or password"
            });
        }

        // set token to cookie
        res.cookie("access_token", data.session.access_token, {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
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
            ...(process.env.NODE_ENV === 'development' && { error: error.message })
        });
    }

})

router.get('/me', async (req, res) => {
    console.log('GET current user')
    try {
        const token = req.cookies.access_token;

        if (!token) {
            console.log('unauthorized user')
            return res.status(401).json({ message: "Not authenticated" });
        }

        const { data, error } = await req.supabase.auth.getUser(token);

        if (error) {
            console.log('invalid token user')
            return res.status(401).json({ message: "Invalid or expired token" });
        }

        console.log('user logged in')
        return res.json(data.user);
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "An error occurred during login",
            ...(process.env.NODE_ENV === 'development' && { error: error.message })
        });
    }
})

router.post('/logout', async (req, res) => {
    console.log('POST logout user')
    try {
        const token = req.cookies?.access_token;

        if (token) {
            await req.supabase.auth.signOut({ token });
        }

        // Clear the cookie
        res.clearCookie('access_token', {
            httpOnly: true,
            sameSite: 'lax',
            secure: false
        });

        return res.json({ success: true, message: "Logged out successfully" });
    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({ success: false, message: "Logout failed" });
    }
})

module.exports = router