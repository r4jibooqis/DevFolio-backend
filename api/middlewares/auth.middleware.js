// auth.middleware.js
const { createClient } = require('@supabase/supabase-js');

const getSupabaseClient = (accessToken) => {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        accessToken ? {
            global: { headers: { Authorization: `Bearer ${accessToken}` } }
        } : undefined
    );
};

const getSupabaseAdmin = () => {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY
    );
};

const auth = async (req, res, next) => {
    try {
        const accessToken = req.cookies?.access_token;

        if (!accessToken) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const supabase = getSupabaseClient(accessToken);
        const { data, error } = await supabase.auth.getUser();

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
        req.supabaseAdmin = getSupabaseAdmin();

        next();
    } catch (err) {
        console.error('Authentication error:', err);
        res.status(500).json({ message: 'Authentication error' });
    }
};

// Export both middlewares
module.exports = auth;