const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validarCamposRegistro, validarCamposLogin } = require('../middleware/validators');

// Ruta de registro
router.post('/registro', validarCamposRegistro, authController.registrarUsuario);

// Ruta de login
router.post('/login', validarCamposLogin, authController.autenticarUsuario);

module.exports = router;