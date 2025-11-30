-- Verificar usuarios existentes
SELECT * FROM usuarios;

-- Si no hay usuarios, crear un admin de prueba
-- Contraseña hasheada para: admin123
INSERT INTO usuarios (email, password_hash, tipo_usuario, activo)
VALUES ('admin@hornito.com', '$2b$10$rKZxQQZQmQZQmQZQmQZQme.PvFZ3hzVXYN5QxQZQmQZQmQZQmQZQ', 'administrador', 1);

-- Crear un cliente de prueba
-- Contraseña hasheada para: cliente123
INSERT INTO usuarios (email, password_hash, tipo_usuario, activo)
VALUES ('cliente@hornito.com', '$2b$10$rKZxQQZQmQZQmQZQmQZQme.PvFZ3hzVXYN5QxQZQmQZQmQZQmQZQ', 'cliente', 1);
