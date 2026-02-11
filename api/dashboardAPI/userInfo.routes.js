const express = require('express')
const router = express.Router({ mergeParams: true });

// authentication middlware
const auth = require('../middlewares/auth.middleware')

// GET user information data for public
router.get('/:username', async (req, res) => {
    console.log('GET user Info data')
    const username = req.params.username;

    try {
        const { data, error } = await req.supabase
            .from('user_info')
            .select('username,display_name,job_title,bio,image_url,github_url,linkedln_url,twitter_url,phone_number,address,cv_url,contact_email')
            .eq('username', username)
            .maybeSingle()

        if (error) {
            console.log(error)
            throw new Error(error)
        }

        const userData = data

        res.status(200).json(userData)
    } catch (error) {
        throw error
    }
})

// GET user information data for admin
router.get('/', auth, async (req, res) => {
    console.log('GET user Info data')
    const username = req.user?.username;
    const email = req.user?.email
    try {
        const { data, error } = await req.supabase
            .from('user_info')
            .select('username,display_name,job_title,bio,image_url,github_url,linkedln_url,twitter_url,phone_number,address,cv_url,contact_email')
            .eq('username', username)
            .maybeSingle()

        if (error) {
            console.log(error)
            throw new Error(error)
        }

        const userData = { ...data, email: email }

        res.status(200).json(userData)
    } catch (error) {
        throw error
    }
})

// import function for saving image file in public/images folder
const { upload, uploadFileSupabase } = require('../lib/UploadFiles');

// route for updating user info
router.patch('/', auth, upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'pdf', maxCount: 1 }
]), async (req, res) => {
    console.log('PATCH User_info data')
    try {
        const userData = req.body;
        const userId = req.user.id;

        //uploaded files
        const imageFile = req.files['image']?.[0];
        const pdfFile = req.files['pdf']?.[0];

        let imageUrl = userData.image_url
        let cvUrl = userData.cv_url

        if (imageFile || userData.delete_image !== '') {
            imageUrl = await uploadFileSupabase(req.supabase, imageFile, userId, userData.delete_image)
        }

        if (pdfFile || userData.delete_cv !== '') {
            cvUrl = await uploadFileSupabase(req.supabase, pdfFile, userId, userData.delete_cv)
        }

        let newUserData = {
            id: userId,
            display_name: userData.display_name,
            job_title: userData.job_title,
            bio: userData.bio,
            github_url: userData.github_url,
            linkedln_url: userData.linkedln_url,
            twitter_url: userData.twitter_url,
            phone_number: userData.phone_number,
            address: userData.address,
            contact_email: userData.contact_email,
            image_url: imageUrl,
            cv_url: cvUrl,
        };

        const { data, error } = await req.supabase
            .from('user_info')
            .update(newUserData)
            .eq('id', userId);

        if (error) {
            console.log(error)
            throw new Error(error)
        }

        res.json(data)
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})

module.exports = router