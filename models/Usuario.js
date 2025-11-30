const db = require('../config/db');
const bcrypt = require('bcrypt');

class Usuario {
    // Crear nuevo usuario con password hasheado
    static async crear(email, password, tipo_usuario = 'cliente') {
        try {
            const password_hash = await bcrypt.hash(password, 10);
            const [result] = await db.execute(
                'INSERT INTO usuarios (email, password_hash, tipo_usuario) VALUES (?, ?, ?)',
                [email, password_hash, tipo_usuario]
            );
            return { id_usuario: result.insertId, email, tipo_usuario };
        } catch (error) {
            throw error;
        }
    }

    // Obtener todos los usuarios
    static async obtenerTodos() {
        try {
            const [rows] = await db.execute(
                'SELECT id_usuario, email, tipo_usuario, fecha_registro, activo, ultimo_acceso FROM usuarios'
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Obtener usuario por ID
    static async obtenerPorId(id_usuario) {
        try {
            const [rows] = await db.execute(
                'SELECT id_usuario, email, tipo_usuario, fecha_registro, activo, ultimo_acceso FROM usuarios WHERE id_usuario = ?',
                [id_usuario]
            );
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Obtener usuario por email (para login)
    static async obtenerPorEmail(email) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM usuarios WHERE email = ?',
                [email]
            );
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Verificar password
    static async verificarPassword(password, password_hash) {
        return await bcrypt.compare(password, password_hash);
    }

    // Actualizar usuario
    static async actualizar(id_usuario, datos) {
        try {
            const campos = [];
            const valores = [];

            if (datos.email) {
                campos.push('email = ?');
                valores.push(datos.email);
            }
            if (datos.password) {
                campos.push('password_hash = ?');
                const password_hash = await bcrypt.hash(datos.password, 10);
                valores.push(password_hash);
            }
            if (datos.tipo_usuario) {
                campos.push('tipo_usuario = ?');
                valores.push(datos.tipo_usuario);
            }
            if (datos.activo !== undefined) {
                campos.push('activo = ?');
                valores.push(datos.activo);
            }

            valores.push(id_usuario);

            const [result] = await db.execute(
                `UPDATE usuarios SET ${campos.join(', ')} WHERE id_usuario = ?`,
                valores
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Actualizar último acceso
    static async actualizarUltimoAcceso(id_usuario) {
        try {
            await db.execute(
                'UPDATE usuarios SET ultimo_acceso = NOW() WHERE id_usuario = ?',
                [id_usuario]
            );
        } catch (error) {
            throw error;
        }
    }

    // Eliminar usuario
    static async eliminar(id_usuario) {
        try {
            const [result] = await db.execute(
                'DELETE FROM usuarios WHERE id_usuario = ?',
                [id_usuario]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Usuario;