// auth.middleware.js
const { createUserClient, createAdminClient } = require('../lib/supabaseClient');

const auth = async (req, res, next) => {
    try {
        const accessToken = req.cookies?.access_token;

        if (!accessToken) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const supabase = createUserClient(accessToken);
        const { data, error } = await supabase.auth.getUser(accessToken);

        if (error || !data?.user) {
            return res.status(401).json({ message: 'Invalid access token' });
        }

        const { data: user, error: userError } = await supabase
            .from('user_info')
            .select('id,user_auth_id,username')
            .eq('user_auth_id', data.user.id)
            .maybeSingle();

        if (userError) {
            console.error('Error fetching user info:', userError);
            return res.status(500).json({ message: 'Error fetching user data' });
        }

        if (user) {
            req.user = {
                userAuthId: user.user_auth_id,
                username: user.username,
                email: data.user.email,
                id: user.id
            }
        }

        // supabase Client
        req.supabase = supabase;

        // supabase Admin
        req.supabaseAdmin = createAdminClient();

        next();
    } catch (err) {
        console.error('Authentication error:', err);
        res.status(500).json({ message: 'Authentication error' });
    }
};

// Export both middlewares
module.exports = auth;
