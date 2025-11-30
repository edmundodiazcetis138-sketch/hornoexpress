const Producto = require('../models/Producto');

const productoController = {
    // Obtener todos los productos
    obtenerTodos: async (req, res) => {
        try {
            const productos = await Producto.obtenerTodos();
            res.json({
                success: true,
                data: productos
            });
        } catch (error) {
            console.error('Error al obtener productos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener productos',
                error: error.message
            });
        }
    },

    // Obtener solo productos activos
    obtenerActivos: async (req, res) => {
        try {
            const productos = await Producto.obtenerActivos();
            res.json({
                success: true,
                data: productos
            });
        } catch (error) {
            console.error('Error al obtener productos activos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener productos activos',
                error: error.message
            });
        }
    },

    // Obtener producto por ID
    obtenerPorId: async (req, res) => {
        try {
            const { id } = req.params;
            const producto = await Producto.obtenerPorId(id);

            if (!producto) {
                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado'
                });
            }

            res.json({
                success: true,
                data: producto
            });
        } catch (error) {
            console.error('Error al obtener producto:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener producto',
                error: error.message
            });
        }
    },

    // Obtener productos por categoría
    obtenerPorCategoria: async (req, res) => {
        try {
            const { id_categoria } = req.params;
            const productos = await Producto.obtenerPorCategoria(id_categoria);
            res.json({
                success: true,
                data: productos
            });
        } catch (error) {
            console.error('Error al obtener productos por categoría:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener productos por categoría',
                error: error.message
            });
        }
    },

    // Buscar productos
    buscar: async (req, res) => {
        try {
            const { termino } = req.query;
            if (!termino) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar un término de búsqueda'
                });
            }

            const productos = await Producto.buscar(termino);
            res.json({
                success: true,
                data: productos
            });
        } catch (error) {
            console.error('Error al buscar productos:', error);
            res.status(500).json({
                success: false,
                message: 'Error al buscar productos',
                error: error.message
            });
        }
    },

    // Crear nuevo producto
    crear: async (req, res) => {
        try {
            const { id_categoria, nombre, descripcion, precio, stock, unidad_medida, imagen_url, ingredientes, activo } = req.body;

            // Validaciones
            if (!id_categoria || !nombre || !descripcion || !precio || stock === undefined || !unidad_medida) {
                return res.status(400).json({
                    success: false,
                    message: 'Todos los campos obligatorios deben ser proporcionados'
                });
            }

            const nuevoProducto = await Producto.crear({
                id_categoria,
                nombre,
                descripcion,
                precio,
                stock,
                unidad_medida,
                imagen_url: imagen_url || null,
                ingredientes: ingredientes || null,
                activo: activo !== undefined ? activo : true
            });

            res.status(201).json({
                success: true,
                message: 'Producto creado exitosamente',
                data: nuevoProducto
            });
        } catch (error) {
            console.error('Error al crear producto:', error);
            res.status(500).json({
                success: false,
                message: 'Error al crear producto',
                error: error.message
            });
        }
    },

    // Actualizar producto
    actualizar: async (req, res) => {
        try {
            const { id } = req.params;
            const datos = req.body;

            const actualizado = await Producto.actualizar(id, datos);

            if (!actualizado) {
                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado o no se pudo actualizar'
                });
            }

            res.json({
                success: true,
                message: 'Producto actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error al actualizar producto:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar producto',
                error: error.message
            });
        }
    },

    // Eliminar producto
    eliminar: async (req, res) => {
        try {
            const { id } = req.params;
            const eliminado = await Producto.eliminar(id);

            if (!eliminado) {
                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado'
                });
            }

            res.json({
                success: true,
                message: 'Producto eliminado exitosamente'
            });
        } catch (error) {
            console.error('Error al eliminar producto:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar producto',
                error: error.message
            });
        }
    }
};

module.exports = productoController;