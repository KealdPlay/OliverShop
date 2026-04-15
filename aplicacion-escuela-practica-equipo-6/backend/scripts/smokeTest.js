/* eslint-disable no-console */
const BASE_URL = process.env.API_URL || "http://localhost:3000";
const USER = process.env.SMOKE_USER || "cajero1";
const PASS = process.env.SMOKE_PASS || "cajero123";
const BARCODE = process.env.SMOKE_BARCODE || "750100000001";

async function call(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} -> ${JSON.stringify(data)}`);
  }
  return data;
}

async function run() {
  const started = Date.now();
  console.log("Iniciando smoke test POS...");

  const login = await call("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario: USER, contrasena: PASS }),
  });
  const token = login.token;
  const user = login.user;
  console.log(`Login OK: ${user.usuario} (${user.rol})`);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const products = await call(`/api/productos?codigo=${BARCODE}`, { headers });
  if (!products.length) throw new Error(`No existe producto con codigo ${BARCODE}`);
  const product = products[0];
  const stockAntes = Number(product.stock);
  console.log(`Producto: ${product.nombre} | Stock antes: ${stockAntes}`);

  const qty = 1;
  const subtotal = Number(product.precio) * qty;
  const totalEsperado = Number((subtotal * 1.16).toFixed(2));
  const recibido = Number((totalEsperado + 10).toFixed(2));

  const sale = await call("/api/ventas", {
    method: "POST",
    headers,
    body: JSON.stringify({
      id_usuario: user.id_usuario,
      metodo_pago: "efectivo",
      recibido,
      items: [{ id_producto: product.id_producto, cantidad: qty }],
    }),
  });
  console.log(`Venta OK: ${sale.id_venta} | Total: ${sale.total} | Cambio: ${sale.cambio}`);

  const afterProducts = await call(`/api/productos?codigo=${BARCODE}`, { headers });
  const stockDespues = Number(afterProducts[0].stock);
  console.log(`Stock despues: ${stockDespues}`);

  if (stockDespues !== stockAntes - qty) {
    throw new Error(`Stock no coincide: esperado ${stockAntes - qty}, obtenido ${stockDespues}`);
  }

  const elapsed = Date.now() - started;
  console.log(`Smoke test completado en ${elapsed} ms`);
  if (elapsed > 40000) {
    console.warn("Advertencia: el flujo supero 40 segundos.");
  }
}

run().catch((err) => {
  console.error("Smoke test fallo:", err.message);
  process.exit(1);
});
