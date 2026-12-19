const express = require('express');
const controller = require('../controllers/auth.controller');
const { resolveOptionalAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', controller.register);
router.post('/login', controller.login);
router.post('/logout', controller.logout);
router.get('/me', resolveOptionalAuth, controller.currentUser);

module.exports = router;
