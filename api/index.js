// create express router
const express = require('express');
const router = express.Router();

//import api routes
const experienceRoutes = require('./dashboardAPI/experience.routes')
const projectsRoutes = require('./dashboardAPI/projects.routes')
const skillsRoutes = require('./dashboardAPI/skills.routes')
const userInfoRoutes = require('./dashboardAPI/userInfo.routes')
const authRoutes = require('./auth/auth.routes')
const googleAuthRoutes = require('./auth/googleAuth.routes')

//middleware
const auth = require('./middlewares/auth.middleware')

//All API routes
router.use('/:username/experience', experienceRoutes);
router.use('/:username/projects', projectsRoutes);
router.use('/:username/skills', skillsRoutes);
router.use('/:username/user-info', userInfoRoutes);
router.use('/auth', authRoutes);
router.use('/auth/google', auth, googleAuthRoutes)

//export router
module.exports = router;