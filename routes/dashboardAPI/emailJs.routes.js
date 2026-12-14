const express = require('express')
const router = express.Router({ mergeParams: true });

//get all user emailjs Keys
router.get('/', async (req, res) => {
    console.log('GET emailjs keys');
    const userAuthId = req.user.userAuthId;

    try {
        const { data, error } = await req.supabase
            .from('emailjs_keys')
            .select('public_key,private_key,service_key,template_key')
            .eq('user_auth_id', userAuthId)
            .single();

        if (error) throw error;

        res.json(data);
    } catch (error) {
        console.log(error)
        res.status(500).json({ error: error.message })
    }
})

// update experience data
router.patch('/', async (req, res) => {
    console.log("PATCH user Emailjs Keys")

    const username = req.user.username;
    const userAuthId = req.user.userAuthId;

    const { public_key, service_key, private_key, template_key } = req.body;

    const { validateEmailJSKeys } = require('../lib/emailjsValidation')

    const emailJsValidate = validateEmailJSKeys({ public_key, private_key, service_key, template_key })

    if (!emailJsValidate.isValid) {
        return res.status(400).json(emailJsValidate.errors);
    }

    try {
        const userEmailjsKeys = {
            user_auth_id: userAuthId,
            username: username,
            public_key,
            private_key,
            service_key,
            template_key
        }
        const { data, error } = await req.supabase
            .from('emailjs_keys')
            .upsert(userEmailjsKeys, { onConflict: 'user_auth_id' })

        if (error) {
            console.log(error)
            throw new Error(error);
        }

        res.json(data)
    } catch (error) {
        res.status(500).json(error)
    }
})

module.exports = router;