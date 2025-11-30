// test_login.js
// Script para probar la funcionalidad de login

const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function testLogin() {
    console.log('\n🔍 DIAGNÓSTICO DE LOGIN - El Hornito Express\n');
    
    try {
        // 1. Verificar conexión a base de datos
        console.log('1️⃣ Probando conexión a base de datos...');
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || 'root',
            database: process.env.DB_NAME || 'hornito_express',
            port: process.env.DB_PORT || 3307
        });
        console.log('   ✅ Conexión exitosa a la base de datos\n');

        // 2. Verificar usuarios existentes
        console.log('2️⃣ Verificando usuarios en la base de datos...');
        const [usuarios] = await connection.query('SELECT id_usuario, email, tipo_usuario, activo FROM usuarios');
        
        if (usuarios.length === 0) {
            console.log('   ❌ NO HAY USUARIOS EN LA BASE DE DATOS');
            console.log('   💡 Ejecuta: node crear_usuarios_prueba.js\n');
        } else {
            console.log(`   ✅ Usuarios encontrados: ${usuarios.length}`);
            usuarios.forEach(u => {
                const estado = u.activo ? '🟢 ACTIVO' : '🔴 INACTIVO';
                console.log(`      ${estado} - ${u.email} (${u.tipo_usuario})`);
            });
            console.log('');
        }

        // 3. Probar autenticación con credenciales de prueba
        console.log('3️⃣ Probando autenticación...');
        
        const emailPrueba = 'admin@hornito.com';
        const passwordPrueba = 'admin123';
        
        const [usuarioTest] = await connection.query(
            'SELECT * FROM usuarios WHERE email = ?',
            [emailPrueba]
        );

        if (usuarioTest.length === 0) {
            console.log(`   ❌ Usuario ${emailPrueba} no existe`);
            console.log('   💡 Ejecuta: node crear_usuarios_prueba.js\n');
        } else {
            console.log(`   ✅ Usuario encontrado: ${emailPrueba}`);
            
            // Verificar contraseña
            const usuario = usuarioTest[0];
            const passwordValido = await bcrypt.compare(passwordPrueba, usuario.password_hash);
            
            if (passwordValido) {
                console.log(`   ✅ Contraseña CORRECTA para: ${emailPrueba}`);
                console.log(`   📧 Email: ${emailPrueba}`);
                console.log(`   🔑 Password: ${passwordPrueba}`);
                console.log(`   👤 Tipo: ${usuario.tipo_usuario}`);
                console.log(`   🟢 Estado: ${usuario.activo ? 'ACTIVO' : 'INACTIVO'}`);
            } else {
                console.log(`   ❌ Contraseña INCORRECTA`);
                console.log('   💡 La contraseña en la BD no coincide con "admin123"');
                console.log('   💡 Ejecuta: node crear_usuarios_prueba.js\n');
            }
        }

        // 4. Verificar estructura de la tabla usuarios
        console.log('\n4️⃣ Verificando estructura de tabla usuarios...');
        const [columnas] = await connection.query(`
            SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_KEY
            FROM INFORMATION_SCHEMA.COLUMNS 
            WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'usuarios'
            ORDER BY ORDINAL_POSITION
        `, [process.env.DB_NAME || 'hornito_express']);
        
        console.log('   Columnas de la tabla usuarios:');
        columnas.forEach(col => {
            console.log(`      - ${col.COLUMN_NAME} (${col.DATA_TYPE})`);
        });

        // 5. Verificar tabla clientes
        console.log('\n5️⃣ Verificando tabla clientes...');
        const [clientes] = await connection.query('SELECT * FROM clientes');
        console.log(`   ✅ Clientes en BD: ${clientes.length}`);
        
        if (clientes.length > 0) {
            clientes.forEach(c => {
                console.log(`      - ${c.nombre} ${c.apellido_paterno} (Usuario ID: ${c.id_usuario})`);
            });
        }

        // 6. Resumen y recomendaciones
        console.log('\n' + '='.repeat(60));
        console.log('📊 RESUMEN DEL DIAGNÓSTICO');
        console.log('='.repeat(60));
        
        if (usuarios.length === 0) {
            console.log('\n❌ PROBLEMA: No hay usuarios en la base de datos');
            console.log('\n🔧 SOLUCIÓN:');
            console.log('   1. Ejecuta: node crear_usuarios_prueba.js');
            console.log('   2. Luego intenta login con:');
            console.log('      Email: admin@hornito.com');
            console.log('      Password: admin123');
        } else {
            console.log('\n✅ Base de datos configurada correctamente');
            console.log('\n🔐 CREDENCIALES PARA PROBAR:');
            usuarios.forEach(u => {
                if (u.email === 'admin@hornito.com') {
                    console.log(`   Admin: ${u.email} / admin123`);
                } else if (u.email === 'cliente@hornito.com') {
                    console.log(`   Cliente: ${u.email} / cliente123`);
                }
            });
            
            console.log('\n🌐 SIGUIENTE PASO:');
            console.log('   1. Inicia el servidor: npm start');
            console.log('   2. Abre: http://localhost:3000/login.html');
            console.log('   3. Abre la consola del navegador (F12)');
            console.log('   4. Intenta hacer login');
            console.log('   5. Revisa la consola para ver errores');
        }

        console.log('\n' + '='.repeat(60) + '\n');
        
        await connection.end();

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        
        if (error.code === 'ECONNREFUSED') {
            console.log('\n🔧 SOLUCIÓN:');
            console.log('   - Verifica que XAMPP esté corriendo');
            console.log('   - Verifica que MySQL esté activo');
            console.log('   - Verifica el puerto en .env (DB_PORT=3307 o 3306)');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.log('\n🔧 SOLUCIÓN:');
            console.log('   - La base de datos "hornito_express" no existe');
            console.log('   - Créala en phpMyAdmin o ejecuta:');
            console.log('     CREATE DATABASE hornito_express;');
        }
        
        console.log('');
        process.exit(1);
    }
}

// Ejecutar
testLogin();
