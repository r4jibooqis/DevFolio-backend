const express = require('express');
const { createClient } = require('@supabase/supabase-js');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

//middleware
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Inituialize Supabase
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);
app.use((req, res, next) => {
    req.supabase = supabase;  // add supabase in request
    next();
});

// test route 
app.get('/', (req, res) => {
    res.send('server is running!');
})

// make "public" folder public
const path = require("path");
app.use(express.static(path.join(__dirname, "public")));

// API Routes
const apiRoutes = require('./api');
app.use('/api', apiRoutes);  // All API routes will be prefixed with /api

// start the server
app.listen(port, () => {
    console.log(`server is running on port ${port}`);
})

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

