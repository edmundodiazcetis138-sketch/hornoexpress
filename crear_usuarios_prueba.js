// crear_usuarios_prueba.js
// Script para crear usuarios de prueba en la base de datos

const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function crearUsuariosPrueba() {
    try {
        // Conexión a la base de datos
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root',
            database: process.env.DB_NAME || 'hornito_express',
            port: process.env.DB_PORT || 3307
        });

        console.log('✅ Conectado a la base de datos');

        // Verificar si ya existen usuarios
        const [usuarios] = await connection.query('SELECT * FROM usuarios');
        console.log(`\n📊 Usuarios existentes en BD: ${usuarios.length}`);
        
        if (usuarios.length > 0) {
            console.log('\nUsuarios actuales:');
            usuarios.forEach(u => {
                console.log(`  - ${u.email} (${u.tipo_usuario})`);
            });
        }

        // Hash de contraseñas
        const passwordAdmin = await bcrypt.hash('admin123', 10);
        const passwordCliente = await bcrypt.hash('cliente123', 10);

        // Crear administrador
        try {
            await connection.query(
                'INSERT INTO usuarios (email, password_hash, tipo_usuario, activo) VALUES (?, ?, ?, ?)',
                ['admin@hornito.com', passwordAdmin, 'administrador', 1]
            );
            console.log('\n✅ Usuario ADMIN creado:');
            console.log('   Email: admin@hornito.com');
            console.log('   Password: admin123');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                console.log('\n⚠️  Usuario admin@hornito.com ya existe');
            } else {
                throw error;
            }
        }

        // Crear cliente
        try {
            const [result] = await connection.query(
                'INSERT INTO usuarios (email, password_hash, tipo_usuario, activo) VALUES (?, ?, ?, ?)',
                ['cliente@hornito.com', passwordCliente, 'cliente', 1]
            );
            
            const idUsuarioCliente = result.insertId;
            
            // Crear registro en tabla clientes
            await connection.query(
                'INSERT INTO clientes (id_usuario, nombre, apellido_paterno, apellido_materno, telefono) VALUES (?, ?, ?, ?, ?)',
                [idUsuarioCliente, 'Juan', 'Pérez', 'García', '9611234567']
            );
            
            console.log('\n✅ Usuario CLIENTE creado:');
            console.log('   Email: cliente@hornito.com');
            console.log('   Password: cliente123');
            console.log('   Nombre: Juan Pérez García');
        } catch (error) {
            if (error.code === 'ER_DUP_ENTRY') {
                console.log('\n⚠️  Usuario cliente@hornito.com ya existe');
            } else {
                throw error;
            }
        }

        // Mostrar todos los usuarios después de crear
        const [usuariosFinales] = await connection.query('SELECT id_usuario, email, tipo_usuario, activo FROM usuarios');
        console.log('\n📊 Usuarios finales en BD:');
        usuariosFinales.forEach(u => {
            console.log(`   ${u.id_usuario}. ${u.email} - ${u.tipo_usuario} (activo: ${u.activo})`);
        });

        await connection.end();
        console.log('\n✅ Script completado exitosamente\n');

    } catch (error) {
        console.error('\n❌ Error:', error.message);
        process.exit(1);
    }
}

// Ejecutar
crearUsuariosPrueba();
