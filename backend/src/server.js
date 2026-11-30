require("dotenv").config();
const { readFile } = require("node:fs/promises");
const path = require("node:path");
const app = require("./app");
const pool = require("./config/db");

async function iniciar() {
  if (!process.env.DATABASE_URL || (process.env.JWT_SECRET || "").length < 32) {
    throw new Error("Configura DATABASE_URL y una JWT_SECRET de 32+ caracteres en .env");
  }
  const schema = await readFile(path.join(__dirname, "../database/pedidos.sql"), "utf8");
  await pool.query(schema);
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`DOBBY PLACE API disponible en http://localhost:${port}/api/health`));
}
iniciar().catch(error => {
  console.error("No se pudo iniciar DOBBY PLACE.", error.code || error.name);
  process.exitCode = 1;
  pool.end().catch(() => {});
});
