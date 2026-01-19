const express = require('express')
const router = express.Router({ mergeParams: true });
const fs = require("fs");

// authentication middlware
const { auth, authOptional } = require('../middlewares/auth.middleware')

// GET user information data
router.get('/:username', authOptional, async (req, res) => {
    console.log('GET user Info data')
    const username = req.user.username || req.params.username;
    try {
        const { data, error } = await req.supabase
            .from('user_info')
            .select('display_name,job_title,bio,image_url,github_url,linkedln_url,twitter_url')
            .eq('username', username)

        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// import function for saving image file in public/images folder
const uploadImage = require('../lib/UploadFile')
const upload = uploadImage('profile')

// route for updating user info
router.patch('/', auth, upload.single("image"), async (req, res) => {
    console.log('PATCH User_info data')
    try {
        const userData = req.body;
        let newUserData = {
            id: userData.id,
            display_name: userData.display_name,
            job_title: userData.job_title,
            bio: userData.bio,
            github_url: userData.github_url,
            linkedln_url: userData.linkedln_url,
            twitter_url: userData.twitter_url,
            image_url: req.file?.filename || userData.image_url
        };

        if (userData.delete_image !== '') {
            // remove image 
            fs.unlink(`public/images/profile/${userData.delete_image}`, (err) => {
                if (err) {
                    console.error("Failed to delete image:", err);
                } else {
                    console.log("Image deleted successfully");
                }
            });
        }

        const { data, error } = await req.supabase.from('user_info').update(newUserData).eq('id', newUserData.id);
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