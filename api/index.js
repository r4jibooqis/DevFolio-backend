// create express router
const express = require('express');
const router = express.Router();

//import api routes
const experienceRoutes = require('./dashboardAPI/experience.routes')
const projectsRoutes = require('./dashboardAPI/projects.routes')
const skillsRoutes = require('./dashboardAPI/skills.routes')
const userInfoRoutes = require('./dashboardAPI/userInfo.routes')
const emailJsKeysRoutes = require('./dashboardAPI/emailJs.routes')
const authRoutes = require('./auth/auth.routes')
const googleAuthRoutes = require('./auth/googleAuth.routes')

//middleware
const { auth } = require('./middlewares/auth.middleware')

//All API routes
router.use('/experience', experienceRoutes);
router.use('/projects', projectsRoutes);
router.use('/skills', skillsRoutes);
router.use('/user-info', userInfoRoutes);
router.use('/emailjs-keys', auth, emailJsKeysRoutes);
router.use('/auth', authRoutes);
router.use('/auth/google', auth, googleAuthRoutes)

//export router
module.exports = router;