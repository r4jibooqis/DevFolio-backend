const express = require('express')
const router = express.Router();
const fs = require("fs");

// GET user information data
router.get('/', async (req, res) => {
    console.log('GET user Info data')
    try {
        const { data, error } = await req.supabase.from('user_info').select('*')

        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// multer for store image file
const multer = require('multer');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/images/profile");
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});
const upload = multer({ storage })

// route for updating user info
router.patch('/', upload.single("image"), async (req, res) => {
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
        console.log(`image_url: ${userData.image_url}`)
        console.log(`image_file: ${req.file}`)
        console.log(`delete_image: ${userData.image_url}`)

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