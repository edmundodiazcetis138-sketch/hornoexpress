// ============================================
// REGISTRO.JS - Manejo de registro de usuarios
// ============================================

document.addEventListener('DOMContentLoaded', function() {
    const registroForm = document.getElementById('registroForm');
    const alertMessage = document.getElementById('alertMessage');
    
    // Event listener para el formulario
    registroForm.addEventListener('submit', handleRegistro);
    
    // Validación de teléfono (solo números)
    const telefonoInput = document.getElementById('telefono');
    telefonoInput.addEventListener('input', function(e) {
        this.value = this.value.replace(/[^0-9]/g, '');
    });
});

// ============================================
// FUNCIÓN DE REGISTRO
// ============================================
async function handleRegistro(e) {
    e.preventDefault();
    
    const alertMessage = document.getElementById('alertMessage');
    
    // Obtener valores del formulario
    const formData = {
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
        nombre: document.getElementById('nombre').value,
        apellido_paterno: document.getElementById('apellido_paterno').value,
        apellido_materno: document.getElementById('apellido_materno').value,
        telefono: document.getElementById('telefono').value,
        fecha_nacimiento: document.getElementById('fecha_nacimiento').value || null
    };
    
    const passwordConfirm = document.getElementById('password_confirm').value;
    
    // Limpiar mensaje de alerta
    alertMessage.style.display = 'none';
    alertMessage.className = 'alert';
    
    // Validaciones
    if (formData.password !== passwordConfirm) {
        showMessage('Las contraseñas no coinciden', 'error');
        return;
    }
    
    if (formData.password.length < 6) {
        showMessage('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }
    
    if (formData.telefono.length !== 10) {
        showMessage('El teléfono debe tener 10 dígitos', 'error');
        return;
    }
    
    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
        showMessage('El email no es válido', 'error');
        return;
    }
    
    try {
        const response = await fetch('/api/auth/registro', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Mostrar mensaje de éxito
            showMessage('Registro exitoso. Redirigiendo al login...', 'success');
            
            // Limpiar formulario
            document.getElementById('registroForm').reset();
            
            // Redirigir al login después de 2 segundos
            setTimeout(() => {
                window.location.href = '/login.html';
            }, 2000);
            
        } else {
            // Mostrar error
            showMessage(data.message || 'Error al registrarse', 'error');
        }
        
    } catch (error) {
        console.error('Error:', error);
        showMessage('Error al conectar con el servidor', 'error');
    }
}

// ============================================
// FUNCIÓN PARA MOSTRAR MENSAJES
// ============================================
function showMessage(message, type) {
    const alertMessage = document.getElementById('alertMessage');
    alertMessage.textContent = message;
    alertMessage.className = `alert alert-${type}`;
    alertMessage.style.display = 'block';
    
    // Hacer scroll al mensaje
    alertMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}