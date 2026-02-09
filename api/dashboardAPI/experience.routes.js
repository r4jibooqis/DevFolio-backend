const express = require('express')
const router = express.Router({ mergeParams: true });

const auth = require('../middlewares/auth.middleware')

//get all experience data for public
router.get('/:username', async (req, res) => {
    console.log('GET experience data');
    const username = req.params.username;
    try {
        const { data: expData, error: ExpError } = await req.supabase
            .from('user_info')
            .select(`experience(
                id,title,place,from_date,to_date,certificate_link,place,details
            )`)
            .eq('username', username)
            .single()

        if (expData && expData.experience) {
            expData.experience.sort((a, b) => {
                return new Date(a.from_date) - new Date(b.from_date) ||
                    new Date(a.to_date) - new Date(b.to_date);
            });
        }

        if (ExpError) throw ExpError;
        res.json(expData.experience);
    } catch (error) {
        console.log(error)
        res.status(500).json({ error: error.message })
    }
})

//get all experience data for admin
router.get('/', auth, async (req, res) => {
    console.log('GET experience data');
    const username = req.user?.username;
    try {
        const { data: expData, error: ExpError } = await req.supabase
            .from('user_info')
            .select(`experience(
                id,title,place,from_date,to_date,certificate_link,place,details
            )`)
            .eq('username', username)
            .single();
        if (ExpError) throw ExpError;
        res.json(expData.experience);
    } catch (error) {
        console.log(error)
        res.status(500).json({ error: error.message })
    }
})

// add new experience data
router.post('/', auth, async (req, res) => {
    console.log('POST experience data');
    try {
        const expData = {
            ...req.body,
            user_id: req.user.id
        }
        const { data, error } = await req.supabase.from('experience').insert(expData)
        if (error) {
            console.log(error)
            throw new Error(error);
        }

        res.json(data)
    } catch (error) {
        res.status(500).json(error)
    }
})

// update experience data
router.patch('/', auth, async (req, res) => {
    console.log("Update experience data")

    try {
        const id = req.body.id;
        const expData = req.body;
        const { data, error } = await req.supabase.from('experience').update(expData).eq('id', id)

        if (error) {
            console.log(error)
            throw new Error(error)
        }

        res.json(data)
    } catch (error) {
        res.status(500).json(error)
    }
})

// delete experience data
router.delete('/', auth, async (req, res) => {
    console.log("DELETE experience data")

    try {
        const expId = req.body.id;
        const { data, error } = await req.supabase.from('experience').delete().eq('id', expId);
        if (error) {
            console.log(error)
            throw new Error(error);
        }
        res.json(data);
    } catch (error) {
        res.status(500).json(error);
    }

})

module.exports = router;