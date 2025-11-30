const db = require('../config/db');

class Categoria {
    // Crear nueva categoría
    static async crear(nombre, descripcion, imagen_url, activa = true) {
        try {
            const [result] = await db.execute(
                'INSERT INTO categorias (nombre, descripcion, imagen_url, activa) VALUES (?, ?, ?, ?)',
                [nombre, descripcion, imagen_url, activa]
            );
            return { id_categoria: result.insertId, nombre, descripcion, imagen_url, activa };
        } catch (error) {
            throw error;
        }
    }

    // Obtener todas las categorías
    static async obtenerTodas() {
        try {
            const [rows] = await db.execute('SELECT * FROM categorias');
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Obtener solo categorías activas
    static async obtenerActivas() {
        try {
            const [rows] = await db.execute('SELECT * FROM categorias WHERE activa = true');
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Obtener categoría por ID
    static async obtenerPorId(id_categoria) {
        try {
            const [rows] = await db.execute(
                'SELECT * FROM categorias WHERE id_categoria = ?',
                [id_categoria]
            );
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Actualizar categoría
    static async actualizar(id_categoria, datos) {
        try {
            const campos = [];
            const valores = [];

            if (datos.nombre) {
                campos.push('nombre = ?');
                valores.push(datos.nombre);
            }
            if (datos.descripcion !== undefined) {
                campos.push('descripcion = ?');
                valores.push(datos.descripcion);
            }
            if (datos.imagen_url !== undefined) {
                campos.push('imagen_url = ?');
                valores.push(datos.imagen_url);
            }
            if (datos.activa !== undefined) {
                campos.push('activa = ?');
                valores.push(datos.activa);
            }

            valores.push(id_categoria);

            const [result] = await db.execute(
                `UPDATE categorias SET ${campos.join(', ')} WHERE id_categoria = ?`,
                valores
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Eliminar categoría
    static async eliminar(id_categoria) {
        try {
            const [result] = await db.execute(
                'DELETE FROM categorias WHERE id_categoria = ?',
                [id_categoria]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Categoria;