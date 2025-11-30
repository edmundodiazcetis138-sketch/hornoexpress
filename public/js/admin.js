// ============================================
// VARIABLES GLOBALES
// ============================================
let currentSection = 'categorias';
let currentData = [];
let editingId = null;

// Configuración de las secciones
const sectionConfig = {
    categorias: {
        title: 'Gestión de Categorías',
        apiUrl: '/api/categorias',
        headers: ['ID', 'Nombre', 'Descripción', 'Activa', 'Acciones'],
        fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true },
            { name: 'descripcion', label: 'Descripción', type: 'textarea', required: false },
            { name: 'imagen_url', label: 'URL de Imagen', type: 'text', required: false },
            { name: 'activa', label: 'Activa', type: 'checkbox', required: false }
        ],
        displayFields: (item) => [
            item.id_categoria,
            item.nombre,
            item.descripcion || 'N/A',
            item.activa ? 'Sí' : 'No'
        ]
    },
    productos: {
        title: 'Gestión de Productos',
        apiUrl: '/api/productos',
        headers: ['ID', 'Nombre', 'Categoría', 'Precio', 'Stock', 'Acciones'],
        fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true },
            { name: 'descripcion', label: 'Descripción', type: 'textarea', required: true },
            { name: 'id_categoria', label: 'Categoría', type: 'select', required: true, options: [] },
            { name: 'precio', label: 'Precio', type: 'number', required: true, step: '0.01' },
            { name: 'stock', label: 'Stock', type: 'number', required: true },
            { name: 'unidad_medida', label: 'Unidad de Medida', type: 'select', required: true, options: [
                { value: 'kg', text: 'Kilogramo' },
                { value: 'g', text: 'Gramo' },
                { value: 'pieza', text: 'Pieza' },
                { value: 'litro', text: 'Litro' },
                { value: 'ml', text: 'Mililitro' },
                { value: 'paquete', text: 'Paquete' }
            ]},
            { name: 'imagen_url', label: 'URL de Imagen', type: 'text', required: false },
            { name: 'es_organico', label: 'Orgánico', type: 'checkbox', required: false },
            { name: 'activo', label: 'Activo', type: 'checkbox', required: false }
        ],
        displayFields: (item) => [
            item.id_producto,
            item.nombre,
            item.categoria || 'N/A',
            `$${parseFloat(item.precio).toFixed(2)}`,
            `${item.stock} ${item.unidad_medida}`
        ]
    },
    clientes: {
        title: 'Gestión de Clientes',
        apiUrl: '/api/clientes',
        headers: ['ID', 'Nombre Completo', 'Email', 'Teléfono', 'Acciones'],
        fields: [
            { name: 'nombre', label: 'Nombre', type: 'text', required: true },
            { name: 'apellido_paterno', label: 'Apellido Paterno', type: 'text', required: true },
            { name: 'apellido_materno', label: 'Apellido Materno', type: 'text', required: true },
            { name: 'telefono', label: 'Teléfono', type: 'tel', required: true, maxlength: 10 },
            { name: 'fecha_nacimiento', label: 'Fecha de Nacimiento', type: 'date', required: false }
        ],
        displayFields: (item) => [
            item.id_cliente,
            `${item.nombre} ${item.apellido_paterno} ${item.apellido_materno}`,
            item.email || 'N/A',
            item.telefono
        ]
    }
};

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticación
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    
    if (!token || userType !== 'administrador') {
        alert('Debes iniciar sesión como administrador');
        window.location.href = '/login.html';
        return;
    }

    // Event Listeners
    document.querySelectorAll('.menu-item[data-section]').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            changeSection(this.dataset.section);
        });
    });

    document.getElementById('btnAdd').addEventListener('click', () => openModal());
    document.getElementById('btnCancelModal').addEventListener('click', closeModal);
    document.querySelector('.close').addEventListener('click', closeModal);
    document.getElementById('modalForm').addEventListener('submit', handleSubmit);
    document.getElementById('btnLogoutAdmin').addEventListener('click', logout);

    // Cargar datos iniciales
    loadData();
});

// ============================================
// FUNCIONES DE NAVEGACIÓN
// ============================================
function changeSection(section) {
    currentSection = section;
    
    // Actualizar menú activo
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Actualizar título
    document.getElementById('sectionTitle').textContent = sectionConfig[section].title;
    
    // Cargar datos
    loadData();
}

// ============================================
// FUNCIONES DE DATOS
// ============================================
async function loadData() {
    try {
        const token = localStorage.getItem('token');
        const config = sectionConfig[currentSection];
        
        // Si es productos, primero cargar categorías
        if (currentSection === 'productos') {
            await loadCategories();
        }
        
        const response = await fetch(config.apiUrl, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Error al cargar datos');
        }
        
        const data = await response.json();
        currentData = data;
        renderTable(data);
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al cargar los datos');
    }
}

async function loadCategories() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/categorias', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.ok) {
            const categorias = await response.json();
            const categoryField = sectionConfig.productos.fields.find(f => f.name === 'id_categoria');
            if (categoryField) {
                categoryField.options = categorias.map(cat => ({
                    value: cat.id_categoria,
                    text: cat.nombre
                }));
            }
        }
    } catch (error) {
        console.error('Error cargando categorías:', error);
    }
}

function renderTable(data) {
    const config = sectionConfig[currentSection];
    const thead = document.getElementById('tableHead');
    const tbody = document.getElementById('tableBody');
    
    // Renderizar encabezados
    thead.innerHTML = `
        <tr>
            ${config.headers.map(h => `<th>${h}</th>`).join('')}
        </tr>
    `;
    
    // Renderizar filas
    tbody.innerHTML = data.map(item => {
        const fields = config.displayFields(item);
        const idField = Object.keys(item)[0]; // Primera propiedad es el ID
        
        return `
            <tr>
                ${fields.map(f => `<td>${f}</td>`).join('')}
                <td>
                    <button class="btn-edit" onclick="editItem(${item[idField]})">✏️</button>
                    <button class="btn-delete" onclick="deleteItem(${item[idField]})">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

// ============================================
// FUNCIONES DEL MODAL
// ============================================
function openModal(id = null) {
    editingId = id;
    const modal = document.getElementById('modal');
    const modalTitle = document.getElementById('modalTitle');
    const formFields = document.getElementById('formFields');
    const config = sectionConfig[currentSection];
    
    modalTitle.textContent = id ? 'Editar' : 'Agregar';
    
    // Generar campos del formulario
    formFields.innerHTML = config.fields.map(field => {
        let input = '';
        
        switch(field.type) {
            case 'textarea':
                input = `<textarea id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''}></textarea>`;
                break;
                
            case 'select':
                const options = field.options || [];
                input = `
                    <select id="${field.name}" name="${field.name}" ${field.required ? 'required' : ''}>
                        <option value="">Seleccionar...</option>
                        ${options.map(opt => `<option value="${opt.value}">${opt.text}</option>`).join('')}
                    </select>
                `;
                break;
                
            case 'checkbox':
                input = `<input type="checkbox" id="${field.name}" name="${field.name}">`;
                break;
                
            default:
                input = `<input type="${field.type}" id="${field.name}" name="${field.name}" 
                    ${field.required ? 'required' : ''}
                    ${field.step ? `step="${field.step}"` : ''}
                    ${field.maxlength ? `maxlength="${field.maxlength}"` : ''}
                >`;
        }
        
        return `
            <div class="form-group">
                <label for="${field.name}">${field.label} ${field.required ? '*' : ''}</label>
                ${input}
            </div>
        `;
    }).join('');
    
    // Si estamos editando, cargar los datos
    if (id) {
        const item = currentData.find(i => Object.values(i)[0] === id);
        if (item) {
            config.fields.forEach(field => {
                const element = document.getElementById(field.name);
                if (element) {
                    if (field.type === 'checkbox') {
                        element.checked = item[field.name];
                    } else {
                        element.value = item[field.name] || '';
                    }
                }
            });
        }
    }
    
    modal.style.display = 'block';
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
    document.getElementById('modalForm').reset();
    editingId = null;
}

async function handleSubmit(e) {
    e.preventDefault();
    
    const config = sectionConfig[currentSection];
    const formData = {};
    
    // Recopilar datos del formulario
    config.fields.forEach(field => {
        const element = document.getElementById(field.name);
        if (element) {
            if (field.type === 'checkbox') {
                formData[field.name] = element.checked ? 1 : 0;
            } else if (field.type === 'number') {
                formData[field.name] = parseFloat(element.value) || 0;
            } else {
                formData[field.name] = element.value;
            }
        }
    });
    
    try {
        const token = localStorage.getItem('token');
        const url = editingId ? `${config.apiUrl}/${editingId}` : config.apiUrl;
        const method = editingId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) {
            throw new Error('Error al guardar');
        }
        
        alert(editingId ? 'Actualizado exitosamente' : 'Creado exitosamente');
        closeModal();
        loadData();
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al guardar los datos');
    }
}

// ============================================
// FUNCIONES CRUD
// ============================================
function editItem(id) {
    openModal(id);
}

async function deleteItem(id) {
    if (!confirm('¿Estás seguro de eliminar este registro?')) {
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        const config = sectionConfig[currentSection];
        
        const response = await fetch(`${config.apiUrl}/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (!response.ok) {
            throw new Error('Error al eliminar');
        }
        
        alert('Eliminado exitosamente');
        loadData();
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error al eliminar el registro');
    }
}

// ============================================
// FUNCIÓN DE LOGOUT
// ============================================
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    window.location.href = '/login.html';
}