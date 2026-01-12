const { createClient } = require('@supabase/supabase-js');

module.exports = async function auth(req, res, next) {
    try {
        const accessToken = req.cookies?.access_token;

        if (!accessToken) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const supabase = createClient(
            process.env.SUPABASE_URL,
            process.env.SUPABASE_ANON_KEY,
            {
                global: {
                    headers: {
                        Authorization: `Bearer ${accessToken}`
                    }
                }
            }
        );


        const { data, error } = await supabase.auth.getUser(accessToken);

        if (error || !data.user) {
            return res.status(401).json({ message: 'Invalid accessToken' });
        }

        req.user = data.user;
        req.supabase = supabase
        next();
    } catch (err) {
        console.error('Auth middleware error:', err);
        res.status(500).json({ message: 'Auth error' });
    }
};
