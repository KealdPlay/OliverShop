-- Seed basico para Oliver Shop POS
-- Ejecutar despues de schema.sql

-- Usuarios de prueba
-- Password plano sugerido: admin123 / cajero123
-- Hash bcrypt generado con costo 10
USE OliverShop;
GO
IF NOT EXISTS (SELECT 1 FROM usuarios WHERE usuario = 'admin')
BEGIN
  INSERT INTO usuarios (nombre, usuario, [contraseña], rol)
  VALUES (
    'Administrador Oliver',
    'admin',
    '$2b$10$7WsIHOq/8eoyh9QHeniteevuYX0JKDbMa4PGsLw.efHJ19qoIE4my',
    'Administrador'
  );
END;

IF NOT EXISTS (SELECT 1 FROM usuarios WHERE usuario = 'cajero1')
BEGIN
  INSERT INTO usuarios (nombre, usuario, [contraseña], rol)
  VALUES (
    'Cajero Uno',
    'cajero1',
    '$2b$10$oIzMzhc4A5Oxkj205h43xOm.Wgz1kJPGpryR83kZ6Y3vH6T6sknL.',
    'Cajero'
  );
END;

-- Productos de ejemplo
IF NOT EXISTS (SELECT 1 FROM productos WHERE codigo_barras = '750100000001')
BEGIN
  INSERT INTO productos (nombre, codigo_barras, precio, stock, categoria, activo)
  VALUES ('Agua 1L', '750100000001', 15.00, 60, 'Bebidas', 1);
END;

IF NOT EXISTS (SELECT 1 FROM productos WHERE codigo_barras = '750100000002')
BEGIN
  INSERT INTO productos (nombre, codigo_barras, precio, stock, categoria, activo)
  VALUES ('Pan de caja', '750100000002', 42.50, 35, 'Abarrotes', 1);
END;

IF NOT EXISTS (SELECT 1 FROM productos WHERE codigo_barras = '750100000003')
BEGIN
  INSERT INTO productos (nombre, codigo_barras, precio, stock, categoria, activo)
  VALUES ('Leche 1L', '750100000003', 28.00, 40, 'Lacteos', 1);
END;

IF NOT EXISTS (SELECT 1 FROM productos WHERE codigo_barras = '750100000004')
BEGIN
  INSERT INTO productos (nombre, codigo_barras, precio, stock, categoria, activo)
  VALUES ('Huevo 12 pzas', '750100000004', 48.00, 20, 'Abarrotes', 1);
END;
