const express = require('express')
const router = express.Router();
const fs = require("fs");

// GET all projects data
router.get('/', async (req, res) => {
    console.log('GET projects data')
    try {
        const { data, error } = await req.supabase.from('projects')
            .select('id, title, description, image, github_link, demo_link, tech_stack')
            .order('created_at', { ascending: true });

        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// POST new projects data
const multer = require('multer');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "public/images/projects");
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + '-' + file.originalname;
        cb(null, uniqueName);
    }
});
const upload = multer({ storage })

router.post('/', upload.single("image"), async (req, res) => {
    console.log('POST projects data')
    try {
        const projectData = req.body;
        const newProjectData = {
            ...projectData,
            tech_stack: JSON.parse(projectData.tech_stack),
            image: req.file.filename,
        }
        const { data, error } = await req.supabase.from('projects').insert(newProjectData);
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// UPDATE projects data
router.patch('/', upload.single("image"), async (req, res) => {
    console.log('PATCH projects data')
    try {
        const projectData = req.body;
        const newProjectData = {
            title: projectData.title,
            description: projectData.description,
            github_link: projectData.github_link,
            demo_link: projectData.demo_link,
            tech_stack: JSON.parse(projectData.tech_stack),
            image: req.file?.filename || projectData.image,
        }
        if (projectData.delete_image) {
            // remove image 
            fs.unlink(`public/images/projects/${projectData.delete_image}`, (err) => {
                if (err) {
                    console.error("Failed to delete image:", err);
                } else {
                    console.log("Image deleted successfully");
                }
            });
        }
        const { data, error } = await req.supabase.from('projects').update(newProjectData).eq('id', projectData.id);
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// DELETE projects data
router.delete('/', async (req, res) => {
    console.log('DELETE projects data');
    try {
        // delete project from database
        const id = req.body.id
        const { data, error } = await req.supabase.from('projects').delete().eq('id', id).select("*")

        // remove image 
        fs.unlink(`public/images/projects/${data[0].image}`, (err) => {
            if (err) {
                console.error("Failed to delete image:", err);
            } else {
                console.log("Image deleted successfully");
            }
        });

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