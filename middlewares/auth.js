const jwt = require('jsonwebtoken');
require('dotenv').config();

// Verificar si el usuario está autenticado
const verificarToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1] || req.session.token;
    
    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Acceso denegado. No se proporcionó token.' 
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ 
            success: false, 
            message: 'Token inválido o expirado.' 
        });
    }
};

// Verificar si el usuario es administrador
const verificarAdmin = (req, res, next) => {
    if (req.usuario.tipo_usuario !== 'administrador') {
        return res.status(403).json({ 
            success: false, 
            message: 'Acceso denegado. Se requieren permisos de administrador.' 
        });
    }
    next();
};

// Verificar sesión para páginas HTML
const verificarSesion = (req, res, next) => {
    if (!req.session.usuario) {
        return res.redirect('/login.html');
    }
    next();
};

// Verificar sesión de administrador para páginas HTML
const verificarSesionAdmin = (req, res, next) => {
    if (!req.session.usuario || req.session.usuario.tipo_usuario !== 'administrador') {
        return res.redirect('/login.html');
    }
    next();
};

module.exports = {
    verificarToken,
    verificarAdmin,
    verificarSesion,
    verificarSesionAdmin
};