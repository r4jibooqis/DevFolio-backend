const express = require('express')
const router = express.Router();

// authentication middlware
const auth = require('../middlewares/auth.middleware')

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
router.post('/', auth, async (req, res) => {
    console.log('POST skills data')
    try {
        const skillsData = {
            ...req.body,
            user_id: req.user.id
        }

        const { data, error } = await req.supabase.from('skills').insert(skillsData);
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        res.sendStatus(500).json(error)
    }
})

// PATCH skill
router.patch('/', auth, async (req, res) => {
    console.log('PATCH skills data')
    const skillData = req.body
    try {
        const { data, error } = await req.supabase.from('skills').update(skillData).eq('id', skillData.id)
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        res.sendStatus(500).json(error)
    }
})

// DELETE skill
router.delete('/', auth, async (req, res) => {
    console.log('DELETE skills data');
    try {
        const id = req.body.id;
        const { data, error } = await req.supabase.from('skills').delete().eq('id', id)
        if (error) {
            console.log(error)
            throw new Error(error)
        }
        res.json(data)
    } catch (error) {
        res.sendStatus(500).json(error)
    }
})

module.exports = router