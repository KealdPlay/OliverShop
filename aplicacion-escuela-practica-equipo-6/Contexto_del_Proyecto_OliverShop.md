# Contexto del Proyecto: Sistema Web POS "Oliver Shop"

## 1. Descripción General
[cite_start]**Oliver Shop** es un sistema web de Punto de Venta (POS) diseñado para automatizar los procesos de control de inventarios y gestión de ventas de un comercio minorista (Minisúper Oliver)[cite: 15]. [cite_start]El objetivo principal es reemplazar los procesos manuales, reducir errores de cobro, evitar el desabasto y agilizar el servicio al cliente[cite: 16, 22, 59, 60]. 

[cite_start]El sistema funcionará en una red local (LAN) [cite: 73] [cite_start]e interactuará con hardware periférico específico (lector de códigos de barras e impresora térmica)[cite: 74].

## 2. Stack Tecnológico y Arquitectura
[cite_start]El desarrollo debe seguir una Arquitectura Orientada a Servicios (SOA) [cite: 330] [cite_start]con un enfoque Cliente-Servidor[cite: 191].
* [cite_start]**Frontend (Capa de Acceso):** Single Page Application (SPA) desarrollada en **Angular**[cite: 96, 108, 172]. [cite_start]Interfaz responsiva, minimalista y con botones grandes para uso táctil[cite: 173, 174].
* [cite_start]**Backend (Capa de Servicios):** API RESTful desarrollada en **Node.js** utilizando **Express**[cite: 109, 186, 593]. [cite_start]Comunicación mediante HTTP y formato JSON[cite: 187, 188].
* [cite_start]**Base de Datos (Capa de Recursos):** Sistema de gestión de bases de datos relacional **SQL Server**[cite: 110, 185].

## 3. Modelo de Base de Datos (SQL Server)
[cite_start]Se deben implementar las siguientes tablas y relaciones según el diagrama Entidad-Relación[cite: 210, 218, 219, 235]:

* [cite_start]**usuarios**: `id_usuario` (int, PK), `nombre` (varchar), `usuario` (varchar), `contraseña` (varchar), `rol` (varchar)[cite: 211, 212, 213, 217].
* [cite_start]**productos**: `id_producto` (int, PK), `nombre` (varchar), `codigo_barras` (varchar), `precio` (decimal), `stock` (int), `categoria` (varchar)[cite: 236, 238, 240, 242, 243, 245].
* [cite_start]**ventas**: `id_venta` (int, PK), `fecha` (datetime), `total` (decimal), `id_usuario` (int, FK)[cite: 221, 224, 228, 230].
* [cite_start]**detalle_venta**: `id_detalle` (int, PK), `id_venta` (int, FK), `id_producto` (int, FK), `cantidad` (int), `subtotal` (decimal)[cite: 222, 226, 229, 231, 233].

## 4. Requisitos Funcionales (RF)
El sistema debe cumplir estrictamente con los siguientes requerimientos:
* **RF1. [cite_start]Gestión de Productos:** CRUD de productos, asociar códigos de barras, asignar precio, categoría y stock inicial[cite: 249, 250, 251, 252].
* **RF2. [cite_start]Control de Inventario:** Descuento automático de stock tras cada venta, registro de entradas y generación de alertas de stock bajo[cite: 271, 272, 273].
* **RF3. [cite_start]Proceso de Venta:** Escaneo mediante código de barras, cálculo automático de subtotal, impuestos y total, registro del método de pago y cálculo de cambio[cite: 275, 276, 277, 278]. 
* **RF4. [cite_start]Gestión de Usuarios:** Autenticación de sistema con inicio de sesión seguro y control de acceso basado en dos roles: Administrador y Cajero[cite: 305, 306, 307].
* **RF5. [cite_start]Generación de Tickets:** Emisión de comprobantes para impresora térmica con desglose de productos, total, fecha y hora[cite: 309, 310, 311].
* **RF6. [cite_start]Reportes:** Reporte diario de ventas, corte de caja, productos más vendidos e historial de transacciones[cite: 313, 314, 315, 316].

## 5. Requisitos No Funcionales (RNF) y Rendimiento
* **Rendimiento en Ventas:** El flujo completo de una venta debe ser capaz de completarse en un máximo de 40 segundos[cite: 279, 325, 471].
* [cite_start]**Tiempo de Respuesta:** Máximo 2 segundos por consulta (API / BD)[cite: 327].
* [cite_start]**Concurrencia:** Soporte de al menos 2 usuarios simultáneos en red local sin degradación[cite: 326].
* **Navegadores Soportados:** Google Chrome v110+, Mozilla Firefox v100+, Microsoft Edge v110+[cite: 152, 153, 154].

## 6. Integración de Hardware
* [cite_start]El frontend debe ser capaz de procesar el input rápido y continuo de un **lector de código de barras USB** (que actúa como un teclado emulado)[cite: 183, 871].
* [cite_start]Generación de salida compatible con **impresoras térmicas de tickets** (conexión USB/LAN)[cite: 183, 872].

## 7. Diseño de Endpoints (API REST)
[cite_start]La arquitectura de red define los siguientes servicios base a implementar[cite: 636]:
* `GET /api/productos`: Consulta de catálogo general o por código de barras.
* `POST /api/ventas`: Registro transaccional de venta y detalle de venta.
* `PUT /api/inventario/:id`: Actualización de stock de un producto específico.
* `DELETE /api/productos/:id`: Eliminación (o baja lógica) de un producto.

## 8. Exclusiones del Alcance (Out of Scope)
Para la versión 1.0 (Release Actual), NO se debe desarrollar:
* [cite_start]Facturación electrónica (CFDI)[cite: 79, 883].
* Tienda en línea (E-commerce) ni pasarelas de pago electrónico[cite: 80, 82].
* [cite_start]Operaciones fuera de la red local (LAN) o alojamiento en la nube pública de interfaz[cite: 81].
* [cite_start]Módulos de nómina o contabilidad fiscal completa[cite: 77, 83].

## 9. Instrucciones para la IA Desarrolladora
1.  **Backend:** Inicia configurando el proyecto en Node.js, define los modelos de BD para SQL Server (usando un ORM como TypeORM o Sequelize, o queries crudos seguros) e implementa la API REST para los módulos de Usuarios, Productos, Inventario y Ventas. Asegura endpoints protegidos con JWT.
2.  **Frontend:** Crea el proyecto en Angular con componentes modulares para: Login, Dashboard Administrativo, Módulo POS (Venta rápida con focus automático para el escáner) y Módulo de Inventario.
3.  [cite_start]**Seguridad y Fiabilidad:** Implementa manejo de errores transaccionales en la BD (ej. si falla guardar el `detalle_venta`, hacer rollback de la `venta`)[cite: 337].