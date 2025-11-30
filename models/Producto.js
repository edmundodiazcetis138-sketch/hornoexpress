const db = require('../config/db');

class Producto {
    // Crear nuevo producto
    static async crear(datos) {
        try {
            const [result] = await db.execute(
                `INSERT INTO productos (id_categoria, nombre, descripcion, precio, stock, 
                unidad_medida, imagen_url, ingredientes, activo) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    datos.id_categoria,
                    datos.nombre,
                    datos.descripcion,
                    datos.precio,
                    datos.stock,
                    datos.unidad_medida,
                    datos.imagen_url || null,
                    datos.ingredientes || null,
                    datos.activo !== undefined ? datos.activo : true
                ]
            );
            return { id_producto: result.insertId, ...datos };
        } catch (error) {
            throw error;
        }
    }

    // Obtener todos los productos con información de categoría
    static async obtenerTodos() {
        try {
            const [rows] = await db.execute(`
                SELECT p.*, c.nombre as categoria_nombre 
                FROM productos p
                LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
                ORDER BY p.fecha_agregado DESC
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Obtener solo productos activos
    static async obtenerActivos() {
        try {
            const [rows] = await db.execute(`
                SELECT p.*, c.nombre as categoria_nombre 
                FROM productos p
                LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
                WHERE p.activo = true
                ORDER BY p.nombre
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Obtener producto por ID
    static async obtenerPorId(id_producto) {
        try {
            const [rows] = await db.execute(`
                SELECT p.*, c.nombre as categoria_nombre 
                FROM productos p
                LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
                WHERE p.id_producto = ?
            `, [id_producto]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    // Obtener productos por categoría
    static async obtenerPorCategoria(id_categoria) {
        try {
            const [rows] = await db.execute(`
                SELECT * FROM productos 
                WHERE id_categoria = ? AND activo = true
                ORDER BY nombre
            `, [id_categoria]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Buscar productos por nombre
    static async buscar(termino) {
        try {
            const [rows] = await db.execute(`
                SELECT p.*, c.nombre as categoria_nombre 
                FROM productos p
                LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
                WHERE p.nombre LIKE ? AND p.activo = true
                ORDER BY p.nombre
            `, [`%${termino}%`]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Actualizar producto
    static async actualizar(id_producto, datos) {
        try {
            const campos = [];
            const valores = [];

            if (datos.id_categoria) {
                campos.push('id_categoria = ?');
                valores.push(datos.id_categoria);
            }
            if (datos.nombre) {
                campos.push('nombre = ?');
                valores.push(datos.nombre);
            }
            if (datos.descripcion !== undefined) {
                campos.push('descripcion = ?');
                valores.push(datos.descripcion);
            }
            if (datos.precio !== undefined) {
                campos.push('precio = ?');
                valores.push(datos.precio);
            }
            if (datos.stock !== undefined) {
                campos.push('stock = ?');
                valores.push(datos.stock);
            }
            if (datos.unidad_medida) {
                campos.push('unidad_medida = ?');
                valores.push(datos.unidad_medida);
            }
            if (datos.imagen_url !== undefined) {
                campos.push('imagen_url = ?');
                valores.push(datos.imagen_url);
            }
            if (datos.ingredientes !== undefined) {
                campos.push('ingredientes = ?');
                valores.push(datos.ingredientes);
            }
            if (datos.activo !== undefined) {
                campos.push('activo = ?');
                valores.push(datos.activo);
            }

            valores.push(id_producto);

            const [result] = await db.execute(
                `UPDATE productos SET ${campos.join(', ')} WHERE id_producto = ?`,
                valores
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Actualizar stock
    static async actualizarStock(id_producto, cantidad) {
        try {
            const [result] = await db.execute(
                'UPDATE productos SET stock = stock + ? WHERE id_producto = ?',
                [cantidad, id_producto]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    // Eliminar producto
    static async eliminar(id_producto) {
        try {
            const [result] = await db.execute(
                'DELETE FROM productos WHERE id_producto = ?',
                [id_producto]
            );
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Producto;