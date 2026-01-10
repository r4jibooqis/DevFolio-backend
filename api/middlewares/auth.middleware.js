module.exports = async function auth(req, res, next) {
    try {
        const token = req.cookies?.access_token;

        if (!token) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const { data, error } = await req.supabase.auth.getUser(token);

        if (error || !data.user) {
            return res.status(401).json({ message: 'Invalid token' });
        }

        req.user = data.user;
        next();
    } catch (err) {
        console.error('Auth middleware error:', err);
        res.status(500).json({ message: 'Auth error' });
    }
};
