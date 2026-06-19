const express = require('express');
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { registerValidation, loginValidation } = require('../middleware/validators');

const router = express.Router();

router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.get('/profile', auth, authController.getProfile);
router.put('/settings', auth, authController.updateSettings);
router.get('/dashboard', auth, authController.getDashboard);
router.get('/history', auth, authController.getHistory);

module.exports = router;
