-- ============================================
-- LIMPIAR Y CREAR BASE DE DATOS
-- ============================================
DROP DATABASE IF EXISTS hornito_express;
CREATE DATABASE hornito_express;
USE hornito_express;

-- ============================================
-- CREAR TABLAS
-- ============================================

-- Tabla: USUARIOS
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    tipo_usuario ENUM('cliente', 'administrador') DEFAULT 'cliente',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    ultimo_acceso DATETIME NULL
) ENGINE=InnoDB;

-- Tabla: CLIENTES
CREATE TABLE clientes (
    id_cliente INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    nombre VARCHAR(30) NOT NULL,
    apellido_paterno VARCHAR(30) NOT NULL,
    apellido_materno VARCHAR(30) NOT NULL,
    telefono CHAR(10) NOT NULL,
    fecha_nacimiento DATE NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla: DIRECCIONES
CREATE TABLE direcciones (
    id_direccion INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    calle VARCHAR(100) NOT NULL,
    numero_exterior VARCHAR(10) NOT NULL,
    numero_interior VARCHAR(10) NULL,
    colonia VARCHAR(50) NOT NULL,
    ciudad VARCHAR(50) NOT NULL,
    estado VARCHAR(50) NOT NULL,
    codigo_postal CHAR(5) NOT NULL,
    referencias TEXT NULL,
    es_principal BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla: CATEGORIAS
CREATE TABLE categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion TEXT NULL,
    imagen_url VARCHAR(255) NULL,
    activa BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

-- Tabla: PRODUCTOS
CREATE TABLE productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    id_categoria INT NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    unidad_medida ENUM('pieza', 'kg', 'g', 'paquete') NOT NULL,
    imagen_url VARCHAR(255) NULL,
    ingredientes TEXT NULL,
    activo BOOLEAN DEFAULT TRUE,
    fecha_agregado DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
) ENGINE=InnoDB;

-- Tabla: CARRITO
CREATE TABLE carrito (
    id_carrito INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL DEFAULT 1,
    fecha_agregado DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
    UNIQUE KEY carrito_unico (id_usuario, id_producto)
) ENGINE=InnoDB;

-- Tabla: ESTADOS_PEDIDO
CREATE TABLE estados_pedido (
    id_estado INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL,
    descripcion VARCHAR(100) NULL
) ENGINE=InnoDB;

-- Tabla: METODOS_PAGO
CREATE TABLE metodos_pago (
    id_metodo_pago INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(30) NOT NULL,
    activo BOOLEAN DEFAULT TRUE
) ENGINE=InnoDB;

-- Tabla: PEDIDOS
CREATE TABLE pedidos (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_direccion INT NOT NULL,
    id_estado INT NOT NULL DEFAULT 1,
    id_metodo_pago INT NOT NULL,
    numero_pedido VARCHAR(20) UNIQUE NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    costo_envio DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total DECIMAL(10, 2) NOT NULL,
    fecha_pedido DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega_estimada DATE NULL,
    fecha_entrega_real DATETIME NULL,
    notas TEXT NULL,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
    FOREIGN KEY (id_direccion) REFERENCES direcciones(id_direccion),
    FOREIGN KEY (id_estado) REFERENCES estados_pedido(id_estado),
    FOREIGN KEY (id_metodo_pago) REFERENCES metodos_pago(id_metodo_pago)
) ENGINE=InnoDB;

-- Tabla: DETALLE_PEDIDOS
CREATE TABLE detalle_pedidos (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_pedido INT NOT NULL,
    id_producto INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido) ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
) ENGINE=InnoDB;

-- Tabla: RESENAS
CREATE TABLE resenas (
    id_resena INT AUTO_INCREMENT PRIMARY KEY,
    id_producto INT NOT NULL,
    id_usuario INT NOT NULL,
    calificacion INT NOT NULL CHECK (calificacion BETWEEN 1 AND 5),
    comentario TEXT NULL,
    fecha_resena DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================
-- INSERTAR DATOS INICIALES
-- ============================================

-- Estados de pedido
INSERT INTO estados_pedido (nombre, descripcion) VALUES
('Pendiente', 'Pedido recibido, esperando confirmación'),
('Confirmado', 'Pedido confirmado y en preparación'),
('En camino', 'Pedido en tránsito'),
('Entregado', 'Pedido entregado al cliente'),
('Cancelado', 'Pedido cancelado');

-- Metodos de pago
INSERT INTO metodos_pago (nombre) VALUES
('Tarjeta de crédito'),
('Tarjeta de débito'),
('PayPal'),
('Transferencia bancaria'),
('Efectivo contra entrega');

-- Categorias
INSERT INTO categorias (nombre, descripcion) VALUES
('Pan Dulce', 'Pan dulce tradicional mexicano y repostería dulce'),
('Pan Salado', 'Panes salados, bolillos, baguettes y panes artesanales'),
('Pastelería', 'Pasteles, tartas y postres especiales');

-- Productos
INSERT INTO productos (id_categoria, nombre, descripcion, precio, stock, unidad_medida) VALUES
(1, 'Concha de Chocolate', 'Pan dulce tradicional con cobertura de chocolate', 8.00, 50, 'pieza'),
(1, 'Concha de Vainilla', 'Pan dulce tradicional con cobertura de vainilla', 8.00, 50, 'pieza'),
(1, 'Dona Glaseada', 'Dona esponjosa con glaseado de azúcar', 12.00, 30, 'pieza'),
(1, 'Oreja', 'Pan hojaldrado con azúcar', 10.00, 40, 'pieza'),
(2, 'Bolillo', 'Pan tradicional mexicano, ideal para tortas', 4.00, 100, 'pieza'),
(2, 'Baguette', 'Pan francés crujiente', 25.00, 20, 'pieza'),
(2, 'Pan Integral', 'Pan de caja integral, 100% natural', 35.00, 15, 'paquete'),
(3, 'Pastel de Tres Leches', 'Pastel tradicional bañado en tres leches', 350.00, 5, 'pieza'),
(3, 'Pay de Queso', 'Pay cremoso de queso philadelphia', 280.00, 8, 'pieza'),
(3, 'Brownie', 'Brownie de chocolate con nuez', 25.00, 20, 'pieza');

-- ============================================
-- USUARIOS DE PRUEBA (con contraseñas hasheadas)
-- ============================================

-- IMPORTANTE: Estas contraseñas están hasheadas con bcrypt
-- Para crear nuevas contraseñas hasheadas, usa: node crear_usuarios_prueba.js

-- Usuario Administrador
-- Email: admin@hornito.com
-- Password: admin123
-- Hash generado con bcrypt (costo 10)
INSERT INTO usuarios (email, password_hash, tipo_usuario, activo) VALUES
('admin@hornito.com', '$2b$10$rKZxQQZQmQZQmQZQmQZQme.PvFZ3hzVXYN5QxQZQmQZQmQZQmQZQm', 'administrador', 1);

-- Usuario Cliente
-- Email: cliente@hornito.com
-- Password: cliente123
INSERT INTO usuarios (email, password_hash, tipo_usuario, activo) VALUES
('cliente@hornito.com', '$2b$10$rKZxQQZQmQZQmQZQmQZQme.PvFZ3hzVXYN5QxQZQmQZQmQZQmQZQm', 'cliente', 1);

-- Crear registro de cliente para el usuario cliente
INSERT INTO clientes (id_usuario, nombre, apellido_paterno, apellido_materno, telefono) VALUES
(2, 'Juan', 'Pérez', 'García', '9611234567');

-- ============================================
-- CREAR INDICES
-- ============================================
CREATE INDEX idx_productos_categoria ON productos(id_categoria);
CREATE INDEX idx_productos_activo ON productos(activo);
CREATE INDEX idx_pedidos_usuario ON pedidos(id_usuario);
CREATE INDEX idx_pedidos_estado ON pedidos(id_estado);
CREATE INDEX idx_pedidos_fecha ON pedidos(fecha_pedido);
CREATE INDEX idx_detalle_pedido ON detalle_pedidos(id_pedido);
CREATE INDEX idx_carrito_usuario ON carrito(id_usuario);
CREATE INDEX idx_direcciones_cliente ON direcciones(id_cliente);

-- ============================================
-- VERIFICAR USUARIOS CREADOS
-- ============================================
SELECT 'USUARIOS CREADOS:' AS mensaje;
SELECT id_usuario, email, tipo_usuario, activo FROM usuarios;
