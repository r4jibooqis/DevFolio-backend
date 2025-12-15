const express = require('express')
const router = express.Router();


// GET all skills data
router.get('/', async (req, res) => {
    console.log('GET skills data')
    try {
        const { data, error } = await req.supabase.from('skills').select('*')
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// POST new skill
router.post('/', async (req, res) => {
    console.log('POST skills data')
    try {
        const skillsData = req.body
        const { data, error } = await req.supabase.from('skills').insert(skillsData);
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// PATCH skill
router.patch('/', async (req, res) => {
    console.log('PATCH skills data')
    try {
        const skillsData = req.body
        const { data, error } = await req.supabase.from('skills').update(skillsData).eq('id', skillsData.id)
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        throw error
    }
})

// DELETE skill
router.delete('/', async (req, res) => {
    console.log('DELETE skills data');
    try {
        const id = res.body.id
        const { data, error } = await req.supabase.from('skills').delete().eq('id', id)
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