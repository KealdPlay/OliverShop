CREATE TABLE usuarios (
  id_usuario INT IDENTITY(1,1) PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  usuario VARCHAR(80) NOT NULL UNIQUE,
  [contraseña] VARCHAR(255) NOT NULL,
  rol VARCHAR(20) NOT NULL CHECK (rol IN ('Administrador', 'Cajero'))
);

CREATE TABLE productos (
  id_producto INT IDENTITY(1,1) PRIMARY KEY,
  nombre VARCHAR(150) NOT NULL,
  codigo_barras VARCHAR(64) NOT NULL UNIQUE,
  precio DECIMAL(10,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  categoria VARCHAR(100) NOT NULL,
  activo BIT NOT NULL DEFAULT 1
);

CREATE TABLE ventas (
  id_venta INT IDENTITY(1,1) PRIMARY KEY,
  fecha DATETIME NOT NULL DEFAULT GETDATE(),
  total DECIMAL(10,2) NOT NULL,
  impuesto DECIMAL(10,2) NOT NULL DEFAULT 0,
  metodo_pago VARCHAR(30) NOT NULL DEFAULT 'efectivo',
  recibido DECIMAL(10,2) NOT NULL DEFAULT 0,
  cambio DECIMAL(10,2) NOT NULL DEFAULT 0,
  id_usuario INT NOT NULL,
  CONSTRAINT FK_ventas_usuarios FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
);

CREATE TABLE detalle_venta (
  id_detalle INT IDENTITY(1,1) PRIMARY KEY,
  id_venta INT NOT NULL,
  id_producto INT NOT NULL,
  cantidad INT NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  CONSTRAINT FK_detalle_venta_ventas FOREIGN KEY (id_venta) REFERENCES ventas(id_venta),
  CONSTRAINT FK_detalle_venta_productos FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);

CREATE TABLE movimientos_inventario (
  id_movimiento INT IDENTITY(1,1) PRIMARY KEY,
  id_producto INT NOT NULL,
  tipo VARCHAR(20) NOT NULL CHECK (tipo IN ('entrada','salida','ajuste')),
  cantidad INT NOT NULL,
  motivo VARCHAR(200) NOT NULL,
  fecha DATETIME NOT NULL DEFAULT GETDATE(),
  CONSTRAINT FK_movimientos_productos FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
);
