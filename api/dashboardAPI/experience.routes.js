const express = require('express')
const router = express.Router();

//get all experience data
router.get('/', async (req, res) => {
    try {
        const { data, error } = await req.supabase.from('experience').select('*');
        if (error) throw error;
        console.log('GET experience data');
        res.json(data);
    } catch (error) {
        console.log(error)
        res.status(500).json({ error: error.message })
    }
})

// add new experience data
router.post('/', async (req, res) => {
    console.log('POST experience data');
    try {
        const expData = req.body;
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
router.patch('/', async (req, res) => {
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
router.delete('/', async (req, res) => {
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