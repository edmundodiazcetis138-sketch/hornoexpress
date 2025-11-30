const Usuario = require('../models/Usuario');
const Cliente = require('../models/Cliente');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const authController = {
    // Registro de nuevo usuario
    registro: async (req, res) => {
        try {
            const { email, password, nombre, apellido_paterno, apellido_materno, telefono, fecha_nacimiento } = req.body;

            // Validaciones
            if (!email || !password || !nombre || !apellido_paterno || !apellido_materno || !telefono) {
                return res.status(400).json({
                    success: false,
                    message: 'Todos los campos obligatorios deben ser proporcionados'
                });
            }

            // Verificar si el email ya existe
            const usuarioExistente = await Usuario.obtenerPorEmail(email);
            if (usuarioExistente) {
                return res.status(400).json({
                    success: false,
                    message: 'El email ya está registrado'
                });
            }

            // Crear usuario (la contraseña se hashea automáticamente en el modelo)
            const nuevoUsuario = await Usuario.crear(email, password, 'cliente');

            // Crear registro de cliente
            const nuevoCliente = await Cliente.crear(
                nuevoUsuario.id_usuario,
                nombre,
                apellido_paterno,
                apellido_materno,
                telefono,
                fecha_nacimiento || null
            );

            // Generar token
            const token = jwt.sign(
                {
                    id_usuario: nuevoUsuario.id_usuario,
                    email: nuevoUsuario.email,
                    tipo_usuario: nuevoUsuario.tipo_usuario
                },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            res.status(201).json({
                success: true,
                message: 'Usuario registrado exitosamente',
                token,
                usuario: {
                    id_usuario: nuevoUsuario.id_usuario,
                    email: nuevoUsuario.email,
                    tipo_usuario: nuevoUsuario.tipo_usuario,
                    id_cliente: nuevoCliente.id_cliente,
                    nombre: nuevoCliente.nombre
                }
            });

        } catch (error) {
            console.error('Error en registro:', error);
            res.status(500).json({
                success: false,
                message: 'Error al registrar usuario',
                error: error.message
            });
        }
    },

    // Login de usuario
    login: async (req, res) => {
        try {
            const { email, password } = req.body;

            // Validaciones
            if (!email || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Email y contraseña son requeridos'
                });
            }

            // Buscar usuario
            const usuario = await Usuario.obtenerPorEmail(email);
            if (!usuario) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales inválidas'
                });
            }

            // Verificar si está activo
            if (!usuario.activo) {
                return res.status(401).json({
                    success: false,
                    message: 'Usuario inactivo. Contacte al administrador'
                });
            }

            // Verificar contraseña
            const passwordValido = await Usuario.verificarPassword(password, usuario.password_hash);
            if (!passwordValido) {
                return res.status(401).json({
                    success: false,
                    message: 'Credenciales inválidas'
                });
            }

            // Actualizar último acceso
            await Usuario.actualizarUltimoAcceso(usuario.id_usuario);

            // Obtener info del cliente si existe
            let infoCliente = null;
            if (usuario.tipo_usuario === 'cliente') {
                infoCliente = await Cliente.obtenerPorIdUsuario(usuario.id_usuario);
            }

            // Generar token
            const token = jwt.sign(
                {
                    id_usuario: usuario.id_usuario,
                    email: usuario.email,
                    tipo_usuario: usuario.tipo_usuario
                },
                process.env.JWT_SECRET,
                { expiresIn: '24h' }
            );

            // Guardar en sesión
            req.session.token = token;
            req.session.usuario = {
                id_usuario: usuario.id_usuario,
                email: usuario.email,
                tipo_usuario: usuario.tipo_usuario
            };

            res.json({
                success: true,
                message: 'Login exitoso',
                token,
                usuario: {
                    id_usuario: usuario.id_usuario,
                    email: usuario.email,
                    tipo_usuario: usuario.tipo_usuario,
                    nombre: infoCliente ? infoCliente.nombre : null,
                    id_cliente: infoCliente ? infoCliente.id_cliente : null
                }
            });

        } catch (error) {
            console.error('Error en login:', error);
            res.status(500).json({
                success: false,
                message: 'Error al iniciar sesión',
                error: error.message
            });
        }
    },

    // Logout
    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) {
                return res.status(500).json({
                    success: false,
                    message: 'Error al cerrar sesión'
                });
            }
            res.json({
                success: true,
                message: 'Sesión cerrada exitosamente'
            });
        });
    },

    // Verificar sesión
    verificarSesion: (req, res) => {
        if (req.session.usuario) {
            res.json({
                success: true,
                usuario: req.session.usuario
            });
        } else {
            res.status(401).json({
                success: false,
                message: 'No hay sesión activa'
            });
        }
    }
};

module.exports = authController;