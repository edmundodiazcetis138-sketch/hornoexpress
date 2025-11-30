// ============================================
// EL HORNITO EXPRESS - TIENDA
// ============================================

// Variables globales
let todosLosProductos = [];
let categoriaActual = 'todas';

// ============================================
// INICIO DE LA APLICACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    inicializarEventos();
    verificarSesion();
    cargarProductos();
});

// ============================================
// GESTIÓN DE EVENTOS
// ============================================
function inicializarEventos() {
    // Botones de categorías
    document.querySelectorAll('nav a[data-categoria]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const categoria = e.target.dataset.categoria;
            filtrarPorCategoria(categoria);
            
            // Actualizar clase activa
            document.querySelectorAll('nav a').forEach(a => a.classList.remove('active'));
            e.target.classList.add('active');
        });
    });

    // Botón de búsqueda
    const btnSearch = document.getElementById('btnSearch');
    const searchInput = document.getElementById('searchInput');
    
    if (btnSearch) {
        btnSearch.addEventListener('click', buscarProductos);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                buscarProductos();
            }
        });
    }

    // Botones de autenticación
    const btnLogin = document.getElementById('btnLogin');
    const btnLogout = document.getElementById('btnLogout');
    
    if (btnLogin) {
        btnLogin.addEventListener('click', () => {
            window.location.href = 'login.html';
        });
    }
    
    if (btnLogout) {
        btnLogout.addEventListener('click', cerrarSesion);
    }
}

// ============================================
// GESTIÓN DE SESIÓN
// ============================================
function verificarSesion() {
    const token = localStorage.getItem('token');
    const usuario = localStorage.getItem('usuario');
    
    if (token && usuario) {
        const userData = JSON.parse(usuario);
        mostrarUsuarioLogueado(userData);
    }
}

function mostrarUsuarioLogueado(usuario) {
    const userInfo = document.getElementById('userInfo');
    const btnLogin = document.getElementById('btnLogin');
    const btnLogout = document.getElementById('btnLogout');
    
    if (userInfo && btnLogin && btnLogout) {
        userInfo.textContent = `Hola, ${usuario.nombre}`;
        userInfo.style.display = 'inline';
        btnLogin.style.display = 'none';
        btnLogout.style.display = 'inline-block';
    }
}

function cerrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    window.location.reload();
}

// ============================================
// CARGA Y GESTIÓN DE PRODUCTOS
// ============================================
async function cargarProductos() {
    try {
        const response = await fetch('/api/productos');
        
        if (!response.ok) {
            throw new Error('Error al cargar productos');
        }
        
        const data = await response.json();
        
        if (data.success) {
            todosLosProductos = data.data.filter(p => p.activo === 1);
            mostrarProductos(todosLosProductos);
        } else {
            mostrarMensaje('Error al cargar los productos', 'error');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarMensaje('No se pudieron cargar los productos', 'error');
        mostrarNoProductos();
    }
}

function filtrarPorCategoria(categoria) {
    categoriaActual = categoria;
    
    if (categoria === 'todas') {
        mostrarProductos(todosLosProductos);
    } else {
        const productosFiltrados = todosLosProductos.filter(
            p => p.id_categoria == categoria
        );
        mostrarProductos(productosFiltrados);
    }
}

function buscarProductos() {
    const searchInput = document.getElementById('searchInput');
    const termino = searchInput.value.toLowerCase().trim();
    
    if (!termino) {
        filtrarPorCategoria(categoriaActual);
        return;
    }
    
    const productosFiltrados = todosLosProductos.filter(p => 
        p.nombre.toLowerCase().includes(termino) ||
        (p.descripcion && p.descripcion.toLowerCase().includes(termino)) ||
        p.nombre_categoria.toLowerCase().includes(termino)
    );
    
    mostrarProductos(productosFiltrados);
}

// ============================================
// RENDERIZADO DE PRODUCTOS
// ============================================
function mostrarProductos(productos) {
    const container = document.getElementById('productosContainer');
    const noProductos = document.getElementById('noProductos');
    
    if (!container) return;
    
    if (productos.length === 0) {
        container.innerHTML = '';
        mostrarNoProductos();
        return;
    }
    
    noProductos.style.display = 'none';
    
    container.innerHTML = productos.map(producto => `
        <div class="producto-card">
            <div class="producto-imagen">
                ${producto.imagen_url 
                    ? `<img src="${producto.imagen_url}" alt="${producto.nombre}">`
                    : `<div class="imagen-placeholder">
                        <span style="font-size: 48px;">🍞</span>
                      </div>`
                }
            </div>
            <div class="producto-info">
                <h3 class="producto-nombre">${producto.nombre}</h3>
                <p class="producto-categoria">${producto.nombre_categoria}</p>
                <p class="producto-descripcion">${producto.descripcion || ''}</p>
                <div class="producto-detalles">
                    <span class="producto-precio">$${parseFloat(producto.precio).toFixed(2)}</span>
                    <span class="producto-unidad">por ${producto.unidad_medida}</span>
                </div>
                ${producto.es_organico ? '<span class="badge-organico">🌱 Orgánico</span>' : ''}
                <div class="producto-stock ${producto.stock > 0 ? 'en-stock' : 'sin-stock'}">
                    ${producto.stock > 0 
                        ? `✓ En stock (${producto.stock})` 
                        : '✗ Agotado'
                    }
                </div>
            </div>
        </div>
    `).join('');
}

function mostrarNoProductos() {
    const noProductos = document.getElementById('noProductos');
    if (noProductos) {
        noProductos.style.display = 'block';
    }
}

// ============================================
// UTILIDADES
// ============================================
function mostrarMensaje(mensaje, tipo = 'info') {
    // Crear elemento de alerta
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;
    alerta.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        background: ${tipo === 'error' ? '#ef4444' : '#10b981'};
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(alerta);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        alerta.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => alerta.remove(), 300);
    }, 3000);
}
