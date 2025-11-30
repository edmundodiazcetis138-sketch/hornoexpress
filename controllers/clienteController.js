const Cliente = require('../models/Cliente');

const clienteController = {
    // Obtener todos los clientes
    obtenerTodos: async (req, res) => {
        try {
            const clientes = await Cliente.obtenerTodos();
            res.json({
                success: true,
                data: clientes
            });
        } catch (error) {
            console.error('Error al obtener clientes:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener clientes',
                error: error.message
            });
        }
    },

    // Obtener cliente por ID
    obtenerPorId: async (req, res) => {
        try {
            const { id } = req.params;
            const cliente = await Cliente.obtenerPorId(id);

            if (!cliente) {
                return res.status(404).json({
                    success: false,
                    message: 'Cliente no encontrado'
                });
            }

            res.json({
                success: true,
                data: cliente
            });
        } catch (error) {
            console.error('Error al obtener cliente:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener cliente',
                error: error.message
            });
        }
    },

    // Buscar clientes
    buscar: async (req, res) => {
        try {
            const { termino } = req.query;
            if (!termino) {
                return res.status(400).json({
                    success: false,
                    message: 'Debe proporcionar un término de búsqueda'
                });
            }

            const clientes = await Cliente.buscar(termino);
            res.json({
                success: true,
                data: clientes
            });
        } catch (error) {
            console.error('Error al buscar clientes:', error);
            res.status(500).json({
                success: false,
                message: 'Error al buscar clientes',
                error: error.message
            });
        }
    },

    // Actualizar cliente
    actualizar: async (req, res) => {
        try {
            const { id } = req.params;
            const datos = req.body;

            const actualizado = await Cliente.actualizar(id, datos);

            if (!actualizado) {
                return res.status(404).json({
                    success: false,
                    message: 'Cliente no encontrado o no se pudo actualizar'
                });
            }

            res.json({
                success: true,
                message: 'Cliente actualizado exitosamente'
            });
        } catch (error) {
            console.error('Error al actualizar cliente:', error);
            res.status(500).json({
                success: false,
                message: 'Error al actualizar cliente',
                error: error.message
            });
        }
    },

    // Eliminar cliente
    eliminar: async (req, res) => {
        try {
            const { id } = req.params;
            const eliminado = await Cliente.eliminar(id);

            if (!eliminado) {
                return res.status(404).json({
                    success: false,
                    message: 'Cliente no encontrado'
                });
            }

            res.json({
                success: true,
                message: 'Cliente eliminado exitosamente'
            });
        } catch (error) {
            console.error('Error al eliminar cliente:', error);
            res.status(500).json({
                success: false,
                message: 'Error al eliminar cliente',
                error: error.message
            });
        }
    }
};

module.exports = clienteController;