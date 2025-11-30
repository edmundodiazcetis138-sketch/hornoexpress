const Categoria = require('../models/Categoria');

const categoriaController = {
    // Obtener todas las categorías
    obtenerTodas: async (req, res) => {
        try {
            const categorias = await Categoria.obtenerTodas();
            res.json({
                success: true,
                data: categorias
            });
        } catch (error) {
            console.error('Error al obtener categorías:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener categorías',
                error: error.message
            });
        }
    },

    // Obtener solo categorías activas
    obtenerActivas: async (req, res) => {
        try {
            const categorias = await Categoria.obtenerActivas();
            res.json({
                success: true,
                data: categorias
            });
        } catch (error) {
            console.error('Error al obtener categorías activas:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener categorías activas',
                error: error.message
            });
        }
    },

    // Obtener categoría por ID
    obtenerPorId: async (req, res) => {
        try {
            const { id } = req.params;
            const categoria = await Categoria.obtenerPorId(id);

            if (!categoria) {
                return res.status(404).json({
                    success: false,
                    message: 'Categoría no encontrada'
                });
            }

            res.json({
                success: true,
                data: categoria
            });
        } catch (error) {
            console.error('Error al obtener categoría:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener categoría',
                error: error.message
            });
        }
    },

    // Crear nueva categoría
    crear: async (req, res) => {
        try {
            const { nombre, descripcion, imagen_url, activa } = req.body;

            if (!nombre) {
                return res.status(400).json({
                    success: false,
                    message: 'El nombre es requerido'
                });
            }

            const nuevaCategoria = await Categoria.crear(
                nombre,
                descripcion || null,
                imagen_url || null,
                activa !== undefined ? activa : true
            );

            res.status(201).json({
                success: true,
                message: 'Categoría creada exitosamente',
                data: nuevaCategoria
            });
        } catch (error) {
            console.error('Error al crear categoría:', error);
            res.status(500).json({
                success: false,
                message: 'Error al crear categoría',
                error: error.message
            });
        }
    },

    // Actualizar categoría
    actualizar: async (req, res) => {
        try {
            const { id } = req.params;
            const datos = req.body;

            const actualizado = await Categoria.actualizar(id, datos);

            if (!actualizado) {
                return res.status(404).json({
                    success: false,
                    message: 'Categoría no encontrada o no se pudo actualizar'
                });
            }

            res.json({
                success: true,
                message: 'Categoría actualizada exitosamente'
            });
        } catch (error) {
            console.error('Error al actualizar categoría:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar categoría',
                error: error.message
            });
        }
    },

    // Eliminar categoría
    eliminar: async (req, res) => {
        try {
            const { id } = req.params;
            const eliminado = await Categoria.eliminar(id);

            if (!eliminado) {
                return res.status(404).json({
                    success: false,
                    message: 'Categoría no encontrada'
                });
            }

            res.json({
                success: true,
                message: 'Categoría eliminada exitosamente'
            });
        } catch (error) {
            console.error('Error al eliminar categoría:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar categoría. Puede tener productos asociados',
                error: error.message
            });
        }
    }
};

module.exports = categoriaController;