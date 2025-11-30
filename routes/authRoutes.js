const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Rutas públicas
router.post('/registro', authController.registro);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/verificar', authController.verificarSesion);

module.exports = router;