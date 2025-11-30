const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productoController');
const { verificarToken, verificarAdmin } = require('../middlewares/auth');

// Rutas públicas
router.get('/', productoController.obtenerTodos);
router.get('/activos', productoController.obtenerActivos);
router.get('/buscar', productoController.buscar);
router.get('/categoria/:id_categoria', productoController.obtenerPorCategoria);
router.get('/:id', productoController.obtenerPorId);

// Rutas protegidas (requieren autenticación de administrador)
router.post('/', verificarToken, verificarAdmin, productoController.crear);
router.put('/:id', verificarToken, verificarAdmin, productoController.actualizar);
router.delete('/:id', verificarToken, verificarAdmin, productoController.eliminar);

module.exports = router;
