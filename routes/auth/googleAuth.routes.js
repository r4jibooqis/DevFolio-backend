const express = require('express')
const router = express.Router();
const { google } = require('googleapis')
const frontend_url = process.env.FRONTEND_URL;

function createOAuthClient() {
    return new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.BACKEND_URL}/api/auth/google/callback`
    )
}

router.get('/connect', async (req, res) => {
    console.log('GET connect Google api user')

    const oauthClient = createOAuthClient()

    const url = oauthClient.generateAuthUrl({
        access_type: 'offline',
        scope: ['https://www.googleapis.com/auth/gmail.modify'],
        prompt: 'consent'
    })

    res.redirect(url)
})

router.get('/callback', async (req, res) => {
    console.log('GET connect Google callback')
    try {
        const { code } = req.query;

        const googleOauth = createOAuthClient();
        const { tokens } = await googleOauth.getToken(code);
        const userId = req.user.id
        const { error } = await req.supabase
            .from('google_accounts')
            .upsert(
                {
                    user_id: userId,
                    refresh_token: tokens.refresh_token,
                    expiry_date: tokens.expiry_date
                },
                { onConflict: ['user_id'] }
            );

        if (error) {
            console.log(error)
            throw new Error(error)
        }

        res.redirect(`${frontend_url}/admin/contact`);
    } catch (error) {
        res.status(403).json({ message: 'callback error', error: error })
    }

});

router.get('/status', async (req, res) => {
    console.log("GET google Auth status")
    const userId = req.user.id

    const { data, error } = await req.supabase
        .from('google_accounts')
        .select('id')
        .eq('user_id', userId)
        .maybeSingle()

    if (error) return res.status(500).json({ error })

    res.json({
        connected: !!data
    })
})


router.get('/emails', async (req, res) => {
    console.log('GET emails from user Gmail')
    try {
        // check first if user is connected with google account
        const userId = req.user.id;
        const { data, error } = await req.supabase
            .from('google_accounts')
            .select('*')
            .eq('user_id', userId)
            .single()

        if (error || !data.refresh_token) {
            return res.status(200).json({
                connected: false,
                emails: []
            })
        }

        // initiate google API for user
        const oauthClient = createOAuthClient();
        oauthClient.setCredentials({
            refresh_token: data.refresh_token,
        });

        // get all messages of user gmail
        const gmail = google.gmail({ version: 'v1', auth: oauthClient });
        const emails = [];
        let list = []

        try {
            list = await gmail.users.messages.list({
                userId: 'me',
                q: 'subject:"Contact us:"',
                maxResults: 50,
            });
        } catch (error) {
            await req.supabase
                .from('google_accounts')
                .delete()
                .eq('user_id', userId)
        }

        const messages = list?.data.messages || [];

        const { getHeaderFrom, getBody, getStatus, getEmailHtml } = require('../lib/emailsLib')

        for (const email of messages) {
            const fullEmail = await gmail.users.messages.get({
                userId: 'me',
                id: email.id,
                format: 'full',
            });
            emails.push({
                id: email.id,
                threadId: email.threadId,
                subject: getHeaderFrom(fullEmail.data.payload.headers, 'Subject'),
                from: getHeaderFrom(fullEmail.data.payload.headers, 'From'),
                to: getHeaderFrom(fullEmail.data.payload.headers, 'To'),
                date: getHeaderFrom(fullEmail.data.payload.headers, 'Date'),
                status: getStatus(fullEmail.data.labelIds),
                body: getBody(fullEmail.data.payload),
                html_body: getEmailHtml(fullEmail.data)
            });
        }

        res.json({
            connected: true,
            emails
        });
    } catch (error) {
        console.log(error)
        res.status(403).json({ message: 'emails error', error: error })
    }
})

router.delete('/delete-email', async (req, res) => {
    console.log("DELETE gmail message")
    const userId = req.user.id;
    const emailId = req.body.email_id;

    try {
        const { data, error } = await req.supabase
            .from('google_accounts')
            .select('*')
            .eq('user_id', userId)
            .single()

        if (error || !data.refresh_token) {
            return res.status(401).json({
                success: false,
                message: 'Google account not connected'
            })
        }

        // initiate google API for user
        const oauthClient = createOAuthClient();
        oauthClient.setCredentials({
            refresh_token: data.refresh_token,
        });

        // get all messages of user gmail
        const gmail = google.gmail({ version: 'v1', auth: oauthClient });
        await gmail.users.messages.trash({
            userId: 'me',
            id: emailId
        });

        // Send success response
        return res.status(200).json({
            success: true,
            message: 'Message deleted successfully'
        });

    } catch (error) {
        console.error('Error deleting message:', error.message);
        return res.status(500).json({
            success: false,
            message: 'Failed to delete message',
            error: error.message
        });
    }
})

router.patch('/modify-email-label', async (req, res) => {
    console.log("PATCH gmail label")
    const userId = req.user.id;
    const emailId = req.body.email_id;
    const newLabel = req.body.new_label;

    console.log(req.body)
    try {
        const { data, error } = await req.supabase
            .from('google_accounts')
            .select('*')
            .eq('user_id', userId)
            .single()

        if (error || !data.refresh_token) {
            return res.status(401).json({
                success: false,
                message: 'Google account not connected'
            })
        }

        // initiate google API for user
        const oauthClient = createOAuthClient();
        oauthClient.setCredentials({
            refresh_token: data.refresh_token,
        });

        let requestBody = {}
        if (newLabel === 'READ') {
            requestBody.removeLabelIds = ['UNREAD']
        }
        if (newLabel === 'UNREAD') {
            requestBody.addLabelIds = ['UNREAD']
        }
        if (newLabel === 'UNARCHIVED') {
            requestBody.addLabelIds = ['INBOX']
        }
        if (newLabel === 'ARCHIVED') {
            requestBody.removeLabelIds = ['INBOX']
        }

        console.log(requestBody)
        // get all messages of user gmail
        const gmail = google.gmail({ version: 'v1', auth: oauthClient });
        await gmail.users.messages.modify({
            userId: 'me',
            id: emailId,
            requestBody: requestBody
        });

        // Send success response
        return res.status(200).json({
            success: true,
            message: 'Message label changed successfully'
        });

    } catch (error) {
        //console.log(error)
        return res.status(500).json({
            success: false,
            message: 'Failed to change label',
            error: error.message
        });
    }
})


router.post('/disconnect', async (req, res) => {
    console.log("POST disconnect gmail")
    const userId = req.user.id;

    try {
        const { data, error } = await req.supabase
            .from('google_accounts')
            .delete()
            .eq('user_id', userId)
            .single()

        if (error) {
            return res.status(401).json({
                success: false,
                message: 'Google account not available'
            })
        }

        return res.status(200).json({
            success: true,
            message: 'Google account removed'
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: 'Failed to change label',
            error: error.message
        });
    }
})


module.exports = router