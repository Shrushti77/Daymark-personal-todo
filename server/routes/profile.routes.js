const express = require('express');
const controller = require('../controllers/profile.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

router.patch('/', controller.updateProfile);
router.patch('/password', controller.changePassword);

module.exports = router;
