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
            .select('display_name,job_title,bio,image_url,github_url,linkedln_url,twitter_url,phone_number,address')
            .eq('username', username)
            .single()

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
            .select('username,display_name,job_title,bio,image_url,github_url,linkedln_url,twitter_url,phone_number,address')
            .eq('username', username)
            .single()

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
const { upload, uploadImageSB } = require('../lib/ImageStoreSB');

// route for updating user info
router.patch('/', auth, upload.single("image"), async (req, res) => {
    console.log('PATCH User_info data')
    try {
        const userData = req.body;
        const userId = req.user.id;

        let imageUrl = userData.image_url

        if (req.file) {
            imageUrl = await uploadImageSB(req.supabase, req.file, userId, userData.delete_image)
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
            image_url: imageUrl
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
        throw error
    }
})

module.exports = router