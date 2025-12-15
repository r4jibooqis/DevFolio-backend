const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Inituialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);
app.set('supabase', supabase);

//middleware
app.use(cors());
app.use(express.json());

// test route 
app.get('/', (req, res) => {
    res.send('server is running!');
})

//get all experience data
app.get('/experience', async (req, res) => {
    try {
        const { data, error } = await supabase.from('experience').select('*');
        if (error) throw error;
        console.log('GET experience data');
        res.json(data);
    } catch (error) {
        console.log(error)
        res.status(500).json({ error: error.message })
    }
})

// add new experience data
app.post('/experience', async (req, res) => {
    console.log('POST experience data');
    try {
        const expData = req.body;
        const { data, error } = await supabase.from('experience').insert(expData)
        if (error) {
            console.log(error)
            throw new Error(error);
        }

        res.json(data)
    } catch (error) {
        res.status(500).json(error)
    }
})

// edit experience data
app.patch('/experience', async (req, res) => {
    try {
        const id = req.body.id;
        const expData = req.body;
        const { data, error } = await supabase.from('experience').update(expData).eq('id', id)

        if (error) {
            console.log(error)
            throw new Error(error)
        }

        res.json(data)
    } catch (error) {
        res.status(500).json(error)
    }
})

app.delete('/experience', async (req, res) => {
    console.log("DELETE experience data")

    try {
        const expId = req.body.id;
        const { data, error } = await supabase.from('experience').delete().eq('id', expId);
        if (error) {
            console.log(error)
            throw new Error(error);
        }
        res.json(data);
    } catch (error) {
        res.status(500).json(error);
    }

})


// start the server
app.listen(port, () => {
    console.log(`server is running on port ${port}`);
})
