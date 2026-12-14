const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const multer = require('multer');
require('dotenv').config();

const { createUserClient } = require('./routes/lib/supabaseClient');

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

// Initialize Supabase: a fresh client for every request,
// so one user's login session is never shared with another user
app.use((req, res, next) => {
    req.supabase = createUserClient();  // add supabase in request
    next();
});

// test route
app.get('/', (req, res) => {
    res.send('server is running!');
})

// make "public" folder public
// (local only: on Vercel, files in public/ are served by the CDN)
const path = require("path");
app.use(express.static(path.join(__dirname, "public")));

// API Routes
const apiRoutes = require('./routes');
app.use('/api', apiRoutes);  // All API routes will be prefixed with /api

// Error handling middleware
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'File is too large (max 2 MB per file)' });
    }
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// start the server only when run directly (npm start / npm run dev).
// On Vercel the exported app is used instead.
if (require.main === module) {
    app.listen(port, () => {
        console.log(`server is running on port ${port}`);
    })
}

module.exports = app;
