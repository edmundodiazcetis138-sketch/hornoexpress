// ============================================
// LOGIN.JS - Manejo de autenticación
// Versión con debugging mejorado
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🔵 Login.js cargado correctamente');
    
    const loginForm = document.getElementById('loginForm');
    const alertMessage = document.getElementById('alertMessage');
    
    if (!loginForm) {
        console.error('❌ No se encontró el formulario loginForm');
        return;
    }
    
    console.log('✅ Formulario encontrado');
    
    // Event listener para el formulario
    loginForm.addEventListener('submit', handleLogin);
    console.log('✅ Event listener agregado');
    
    // Verificar si ya está logueado
    const token = localStorage.getItem('token');
    if (token) {
        console.log('🔑 Token encontrado en localStorage');
        const userType = localStorage.getItem('userType');
        console.log('👤 Tipo de usuario:', userType);
        
        if (userType === 'administrador') {
            console.log('➡️ Redirigiendo a /admin.html');
            window.location.href = '/admin.html';
        } else {
            console.log('➡️ Redirigiendo a /index.html');
            window.location.href = '/index.html';
        }
    } else {
        console.log('ℹ️ No hay sesión activa');
    }
});

// ============================================
// FUNCIÓN DE LOGIN
// ============================================
async function handleLogin(e) {
    e.preventDefault();
    console.log('\n🔵 Iniciando proceso de login...');
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const alertMessage = document.getElementById('alertMessage');
    
    console.log('📧 Email ingresado:', email);
    console.log('🔑 Password ingresado:', password ? '(presente)' : '(vacío)');
    
    // Limpiar mensaje de alerta
    alertMessage.style.display = 'none';
    alertMessage.className = 'alert';
    
    try {
        console.log('📡 Enviando petición a /api/auth/login...');
        
        const requestBody = {
            email: email,
            password: password
        };
        
        console.log('📦 Datos a enviar:', { email, password: '***' });
        
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });
        
        console.log('📨 Respuesta recibida - Status:', response.status);
        console.log('📨 Response OK:', response.ok);
        
        const data = await response.json();
        console.log('📄 Datos de respuesta:', data);
        
        if (response.ok && data.success) {
            console.log('✅ Login exitoso!');
            console.log('🎫 Token recibido:', data.token ? 'SÍ' : 'NO');
            console.log('👤 Usuario:', data.usuario);
            
            // Guardar token y datos de usuario
            localStorage.setItem('token', data.token);
            localStorage.setItem('userType', data.usuario.tipo_usuario);
            localStorage.setItem('userId', data.usuario.id_usuario);
            localStorage.setItem('userEmail', data.usuario.email);
            
            console.log('💾 Datos guardados en localStorage:');
            console.log('   - token:', localStorage.getItem('token') ? 'guardado' : 'NO guardado');
            console.log('   - userType:', localStorage.getItem('userType'));
            console.log('   - userId:', localStorage.getItem('userId'));
            console.log('   - userEmail:', localStorage.getItem('userEmail'));
            
            // Guardar nombre si existe
            if (data.usuario.nombre) {
                localStorage.setItem('userName', data.usuario.nombre);
                console.log('   - userName:', data.usuario.nombre);
            }
            
            // Mostrar mensaje de éxito
            showMessage('✅ Inicio de sesión exitoso. Redirigiendo...', 'success');
            
            // Redirigir según el tipo de usuario
            const tipoUsuario = data.usuario.tipo_usuario;
            console.log('🔄 Preparando redirección para tipo:', tipoUsuario);
            
            setTimeout(() => {
                if (tipoUsuario === 'administrador') {
                    console.log('➡️ Redirigiendo a panel de administrador...');
                    window.location.href = '/admin.html';
                } else {
                    console.log('➡️ Redirigiendo a página principal...');
                    window.location.href = '/index.html';
                }
            }, 1500); // Aumentado a 1.5 segundos para ver el mensaje
            
        } else {
            console.error('❌ Login fallido');
            console.error('Mensaje:', data.message);
            console.error('Success flag:', data.success);
            
            // Mostrar error
            showMessage(data.message || 'Error al iniciar sesión', 'error');
        }
        
    } catch (error) {
        console.error('💥 ERROR CRÍTICO en el proceso de login:');
        console.error('Tipo de error:', error.name);
        console.error('Mensaje:', error.message);
        console.error('Stack:', error.stack);
        
        // Verificar si es un error de red
        if (error.message.includes('fetch')) {
            showMessage('❌ No se pudo conectar con el servidor. ¿Está el servidor corriendo?', 'error');
        } else {
            showMessage('❌ Error al conectar con el servidor', 'error');
        }
    }
}

// ============================================
// FUNCIÓN PARA MOSTRAR MENSAJES
// ============================================
function showMessage(message, type) {
    console.log(`📢 Mostrando mensaje [${type}]:`, message);
    
    const alertMessage = document.getElementById('alertMessage');
    
    if (!alertMessage) {
        console.error('❌ No se encontró el elemento alertMessage');
        alert(message); // Fallback
        return;
    }
    
    alertMessage.textContent = message;
    alertMessage.className = `alert alert-${type}`;
    alertMessage.style.display = 'block';
    
    console.log('✅ Mensaje mostrado en pantalla');
}

// ============================================
// DEBUGGING AL CARGAR LA PÁGINA
// ============================================
console.log('🔍 Estado de localStorage:');
console.log('   - token:', localStorage.getItem('token') || 'no existe');
console.log('   - userType:', localStorage.getItem('userType') || 'no existe');
console.log('   - userId:', localStorage.getItem('userId') || 'no existe');
console.log('   - userName:', localStorage.getItem('userName') || 'no existe');
console.log('   - userEmail:', localStorage.getItem('userEmail') || 'no existe');
