const { createClient } = require('@supabase/supabase-js');

// Server-side clients must not keep a session in memory or run the
// auto-refresh timer: one server instance handles many users at once.
const serverAuthOptions = {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
};

// Client with the anon key. Pass the user's access token to act as that user.
const createUserClient = (accessToken) => {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_ANON_KEY,
        {
            auth: serverAuthOptions,
            ...(accessToken && {
                global: { headers: { Authorization: `Bearer ${accessToken}` } }
            })
        }
    );
};

// Client with the service role key. Server only, never send to the browser.
const createAdminClient = () => {
    return createClient(
        process.env.SUPABASE_URL,
        process.env.SUPABASE_SERVICE_ROLE_KEY,
        { auth: serverAuthOptions }
    );
};

module.exports = {
    createUserClient,
    createAdminClient
};
