const { Sequelize } = require("sequelize");
require("dotenv").config();

const useLocalDb =
  process.env.DB_USE_LOCALDB === "true" || process.env.DB_USE_LOCALDB === "1";
const useWindowsAuth =
  useLocalDb ||
  process.env.DB_USE_WINDOWS_AUTH === "true" ||
  process.env.DB_USE_WINDOWS_AUTH === "1";

if (useLocalDb) {
  const net = require("net");
  const { execSync } = require("child_process");

  try {
    execSync('sqllocaldb start MSSQLLocalDB', { stdio: 'ignore' });
    const output = execSync('sqllocaldb info MSSQLLocalDB').toString();
    const match = output.match(/Instance pipe name:\s+(.+)/);
    
    if (match && match[1]) {
      let pipeName = match[1].trim();
      if (pipeName.startsWith('np:')) pipeName = pipeName.substring(3);

      const proxyPort = Math.floor(Math.random() * 50000) + 10000;
      const server = net.createServer((c) => {
        let pipeClient = net.createConnection(pipeName, () => {
          c.pipe(pipeClient);
          pipeClient.pipe(c);
        });

        pipeClient.on("error", (err) => {
          if (err.code === 'ENOENT') {
            console.log("[LocalDB Proxy] LocalDB seems to be sleeping. Waking it up...");
            try {
              execSync('sqllocaldb start MSSQLLocalDB', { stdio: 'ignore' });
              const output = execSync('sqllocaldb info MSSQLLocalDB').toString();
              const match = output.match(/Instance pipe name:\s+(.+)/);
              if (match && match[1]) {
                let newPipe = match[1].trim();
                if (newPipe.startsWith('np:')) newPipe = newPipe.substring(3);
                pipeName = newPipe; // Update the pipe name for future connections
                
                // Retry with the new pipe
                const retryClient = net.createConnection(pipeName, () => {
                  c.pipe(retryClient);
                  retryClient.pipe(c);
                });
                retryClient.on("error", (retryErr) => {
                  console.error("Pipe Retry Error:", retryErr.message);
                  c.end();
                });
                c.on("error", () => retryClient.end());
                return;
              }
            } catch (e) {
              console.error("[LocalDB Proxy] Could not wake up LocalDB:", e.message);
            }
          }
          console.error("Pipe Error:", err.message);
          c.end();
        });

        c.on("error", () => pipeClient.end());
      });

      server.on("error", (e) => {
        if (e.code !== "EADDRINUSE") console.error("Proxy error:", e.message);
      });

      server.listen(proxyPort, "127.0.0.1", () => {
        console.log(`[LocalDB Proxy] Tubería conectada en TCP 127.0.0.1:${proxyPort}...`);
      });

      process.env.DB_HOST = "127.0.0.1";
      process.env.DB_PORT = proxyPort.toString();
    } else {
      console.warn("[LocalDB Proxy] No se pudo obtener la tubería de MSSQLLocalDB. Verifica sqllocaldb.");
    }
  } catch (err) {
    console.warn(`[LocalDB Proxy] No se pudo iniciar el proxy: ${err.message}`);
  }
}

const dialectOptions = {
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

if (useWindowsAuth) {
  dialectOptions.authentication = {
    type: "default",
    options: {},
  };
}

if (process.env.DB_INSTANCE && !useLocalDb) {
  dialectOptions.options.instanceName = process.env.DB_INSTANCE;
}

const sequelize = new Sequelize(
  process.env.DB_NAME,
  useWindowsAuth ? null : process.env.DB_USER,
  useWindowsAuth ? null : process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST || (useLocalDb ? "127.0.0.1" : "localhost"),
    ...(dialectOptions.options.instanceName
      ? {}
      : { port: Number(process.env.DB_PORT || 1433) }),
    dialect: "mssql",
    logging: false,
    dialectOptions,
  }
);

module.exports = sequelize;
