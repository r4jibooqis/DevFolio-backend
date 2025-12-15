const express = require('express')
const router = express.Router();

// GET all projects data
router.get('/', async (req, res) => {
    console.log('GET projects data')
    try {
        const { data, error } = await req.supabase.from('projects').select('*')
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
router.post('/', async (req, res) => {
    console.log('POST projects data')
    try {
        const projectData = req.body
        const { data, error } = await req.supabase.from('projects').insert(projectData);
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
router.patch('/', async (req, res) => {
    console.log('PATCH projects data')
    try {
        const projectData = req.body
        const { data, error } = await req.supabase.from('projects').update(projectData).eq('id', projectData.id)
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
        const id = res.body.id
        const { data, error } = await req.supabase.from('projects').delete().eq('id', id)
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