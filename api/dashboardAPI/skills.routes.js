const express = require('express')
const router = express.Router({ mergeParams: true });

// authentication middlware
const auth = require('../middlewares/auth.middleware')

// GET all skills data for public
router.get('/:username', async (req, res) => {
    console.log('GET skills data')
    const username = req.params.username;
    try {
        const { data: skillsData, error: skillsError } = await req.supabase
            .from('user_info')
            .select(`skills(
                id,name,level,bar_level,category
            )`)
            .eq('username', username)
            .single();
        if (skillsError) {
            throw new Error(skillsError)
        }
        res.json(skillsData.skills)
    } catch (error) {
        throw error
    }
})

// GET all skills data for admin
router.get('/', auth, async (req, res) => {
    console.log('GET skills data')
    const username = req.user?.username;
    try {
        const { data: skillsData, error: skillsError } = await req.supabase
            .from('user_info')
            .select(`skills(
                id,name,level,bar_level,category
            )`)
            .eq('username', username)
            .single();
        if (skillsError) {
            throw new Error(skillsError)
        }
        res.json(skillsData.skills)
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
    const userId = req.user.id;
    try {
        const { data, error } = await req.supabase
            .from('skills')
            .update(skillData)
            .eq('id', skillData.id)
            .eq('user_id', userId)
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
        const userId = req.user.id;
        const { data, error } = await req.supabase
            .from('skills')
            .delete()
            .eq('id', id)
            .eq('user_id', userId)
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