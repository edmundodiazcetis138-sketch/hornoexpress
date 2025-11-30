const express = require('express');
const router = express.Router();
const categoriaController = require('../controllers/categoriaController');
const { verificarToken, verificarAdmin } = require('../middlewares/auth');

// Rutas públicas
router.get('/', categoriaController.obtenerTodas);
router.get('/activas', categoriaController.obtenerActivas);
router.get('/:id', categoriaController.obtenerPorId);

// Rutas protegidas (requieren autenticación de administrador)
router.post('/', verificarToken, verificarAdmin, categoriaController.crear);
router.put('/:id', verificarToken, verificarAdmin, categoriaController.actualizar);
router.delete('/:id', verificarToken, verificarAdmin, categoriaController.eliminar);

module.exports = router;
