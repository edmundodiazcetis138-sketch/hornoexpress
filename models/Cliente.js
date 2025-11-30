const db = require('../config/db');

class Cliente {
    // Crear nuevo cliente
    static async crear(id_usuario, nombre, apellido_paterno, apellido_materno, telefono, fecha_nacimiento) {
        try {
            const [result] = await db.execute(
                `INSERT INTO clientes (id_usuario, nombre, apellido_paterno, apellido_materno, telefono, fecha_nacimiento) 
                VALUES (?, ?, ?, ?, ?, ?)`,
                [id_usuario, nombre, apellido_paterno, apellido_materno, telefono, fecha_nacimiento]
            );
            return { 
                id_cliente: result.insertId, 
                id_usuario, 
                nombre, 
                apellido_paterno, 
                apellido_materno, 
                telefono, 
                fecha_nacimiento 
            };
        } catch (error) {
            throw error;
        }
    }

    // Obtener todos los clientes con información de usuario
    static async obtenerTodos() {
        try {
            const [rows] = await db.execute(`
                SELECT c.*, u.email, u.fecha_registro, u.activo
                FROM clientes c
                INNER JOIN usuarios u ON c.id_usuario = u.id_usuario
                ORDER BY c.apellido_paterno, c.nombre
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Obtener cliente por ID
    static async obtenerPorId(id_cliente) {
        try {
            const [rows] = await db.execute(`
                SELECT c.*, u.email, u.fecha_registro, u.activo
                FROM clientes c
                INNER JOIN usuarios u ON c.id_usuario = u.id_usuario
                WHERE c.id_cliente = ?
            `, [id_cliente]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Obtener cliente por ID de usuario
    static async obtenerPorIdUsuario(id_usuario) {
        try {
            const [rows] = await db.execute(`
                SELECT c.*, u.email, u.fecha_registro, u.activo
                FROM clientes c
                INNER JOIN usuarios u ON c.id_usuario = u.id_usuario
                WHERE c.id_usuario = ?
            `, [id_usuario]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Actualizar cliente
    static async actualizar(id_cliente, datos) {
        try {
            const campos = [];
            const valores = [];

            if (datos.nombre) {
                campos.push('nombre = ?');
                valores.push(datos.nombre);
            }
            if (datos.apellido_paterno) {
                campos.push('apellido_paterno = ?');
                valores.push(datos.apellido_paterno);
            }
            if (datos.apellido_materno) {
                campos.push('apellido_materno = ?');
                valores.push(datos.apellido_materno);
            }
            if (datos.telefono) {
                campos.push('telefono = ?');
                valores.push(datos.telefono);
            }
            if (datos.fecha_nacimiento !== undefined) {
                campos.push('fecha_nacimiento = ?');
                valores.push(datos.fecha_nacimiento);
            }

            valores.push(id_cliente);

            const [result] = await db.execute(
                `UPDATE clientes SET ${campos.join(', ')} WHERE id_cliente = ?`,
                valores
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Eliminar cliente
    static async eliminar(id_cliente) {
        try {
            const [result] = await db.execute(
                'DELETE FROM clientes WHERE id_cliente = ?',
                [id_cliente]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Buscar clientes
    static async buscar(termino) {
        try {
            const [rows] = await db.execute(`
                SELECT c.*, u.email, u.activo
                FROM clientes c
                INNER JOIN usuarios u ON c.id_usuario = u.id_usuario
                WHERE c.nombre LIKE ? 
                   OR c.apellido_paterno LIKE ? 
                   OR c.apellido_materno LIKE ?
                   OR u.email LIKE ?
                ORDER BY c.apellido_paterno, c.nombre
            `, [`%${termino}%`, `%${termino}%`, `%${termino}%`, `%${termino}%`]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Cliente;