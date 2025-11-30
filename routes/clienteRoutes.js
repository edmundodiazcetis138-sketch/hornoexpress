const express = require('express');
const router = express.Router();
const clienteController = require('../controllers/clienteController');
const { verificarToken, verificarAdmin } = require('../middlewares/auth');

// Todas las rutas requieren autenticación de administrador
router.get('/', verificarToken, verificarAdmin, clienteController.obtenerTodos);
router.get('/buscar', verificarToken, verificarAdmin, clienteController.buscar);
router.get('/:id', verificarToken, verificarAdmin, clienteController.obtenerPorId);
router.put('/:id', verificarToken, verificarAdmin, clienteController.actualizar);
router.delete('/:id', verificarToken, verificarAdmin, clienteController.eliminar);

module.exports = router;