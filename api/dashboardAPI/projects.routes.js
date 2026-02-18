const express = require('express')
const router = express.Router({ mergeParams: true });

// authentication middlware
const auth = require('../middlewares/auth.middleware')

// GET all projects data for public
router.get('/:username', async (req, res) => {
    console.log('GET projects data')
    const username = req.params.username;
    try {
        const { data: projectsData, error: projectsError } = await req.supabase
            .from('user_info')
            .select(`projects(
                id,title,description,image,github_link,demo_link,tech_stack
            )`)
            .eq('username', username)
            .maybeSingle();
        if (projectsError) {
            throw new Error(projectsError)
        }
        res.json(projectsData.projects)
    } catch (error) {
        throw error
    }
})

// GET all projects data for admin
router.get('/', auth, async (req, res) => {
    console.log('GET projects data')
    const username = req.user?.username;
    try {
        const { data: projectsData, error: projectsError } = await req.supabase
            .from('user_info')
            .select(`projects(
                id,title,description,image,github_link,demo_link,tech_stack
            )`)
            .eq('username', username)
            .maybeSingle();
        if (projectsError) {
            throw new Error(projectsError)
        }
        res.json(projectsData.projects)
    } catch (error) {
        throw error
    }
})

const { upload, uploadFileSupabase } = require('../lib/UploadFiles');

router.post('/', auth, upload.single("image"), async (req, res) => {
    console.log('POST projects data')
    try {
        const imageUrl = await uploadFileSupabase(req.supabase, req.file, req.user.id)

        const projectData = req.body;
        const newProjectData = {
            ...projectData,
            tech_stack: JSON.parse(projectData.tech_stack),
            image: imageUrl,
            user_id: req.user.id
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
router.patch('/', auth, upload.single("image"), async (req, res) => {
    console.log('PATCH projects data')
    try {
        const projectData = req.body;
        const userId = req.user.id;

        let imageUrl = projectData.image
        if (req.file) {
            imageUrl = await uploadFileSupabase(req.supabase, req.file, req.user.id, projectData.delete_image)
        }

        const newProjectData = {
            title: projectData.title,
            description: projectData.description,
            github_link: projectData.github_link,
            demo_link: projectData.demo_link,
            tech_stack: JSON.parse(projectData.tech_stack),
            image: imageUrl
        }

        const { data, error } = await req.supabase
            .from('projects')
            .update(newProjectData)
            .eq('id', projectData.id)
            .eq('user_id', userId)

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
router.delete('/', auth, async (req, res) => {
    console.log('DELETE projects data');
    try {
        // delete project from database
        const id = req.body.id
        const userId = req.user.id;
        const { data, error } = await req.supabase
            .from('projects')
            .delete()
            .eq('id', id)
            .eq('user_id', userId)
            .select("*").single()

        // remove image from db
        const oldFilename = data.image.split('https://vbbtuvpmjvspxbqeupkm.supabase.co/storage/v1/object/public/portfolio_bucket/')[1]
        const { error: removeError } = await req.supabase.storage
            .from('portfolio_bucket')
            .remove([oldFilename]);

        if (error || removeError) {
            console.log(error || removeError)
            throw new Error(error || removeError)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

module.exports = router