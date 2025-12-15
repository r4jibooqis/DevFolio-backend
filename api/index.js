// create express router
const express = require('express');
const router = express.Router();

//import api routes
const experienceRoutes = require('./dashboardAPI/experience.routes')
const projectsRoutes = require('./dashboardAPI/porjects.routes')
const skillsRoutes = require('./dashboardAPI/skills.routes')

//All API routes
router.use('/experience', experienceRoutes);
router.use('/projects', projectsRoutes);
router.use('/skills', skillsRoutes);

//export router
module.exports = router;