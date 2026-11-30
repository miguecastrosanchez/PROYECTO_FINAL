const router = require("express").Router();
const pool = require("../config/db");
const { verificarToken } = require("../middlewares/auth");

const uuidV4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

router.post("/", verificarToken, async (req, res, next) => {
  const { ids, clave } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0 || ids.length > 30
      || !ids.every(id => Number.isSafeInteger(id) && id > 0 && id <= 2147483647)
      || new Set(ids).size !== ids.length || typeof clave !== "string" || !uuidV4.test(clave)) {
    return res.status(400).json({ error: "El carrito contiene datos inválidos." });
  }

  let client;
  try {
    client = await pool.connect();
    await client.query("BEGIN");
    // Serializa reintentos del mismo comprador, incluso si llegan al mismo tiempo.
    const buyer = await client.query("SELECT id FROM usuarios WHERE id = $1 FOR UPDATE", [req.usuario.id]);
    if (!buyer.rowCount) {
      await client.query("ROLLBACK");
      return res.status(401).json({ error: "Vuelve a iniciar sesión." });
    }

    const previous = await client.query(
      "SELECT id, total FROM pedidos WHERE comprador_id = $1 AND clave = $2",
      [req.usuario.id, clave]
    );
    if (previous.rowCount) {
      await client.query("COMMIT");
      return res.json(previous.rows[0]);
    }

    const products = await client.query(
      `SELECT id, usuario_id, titulo, precio FROM publicaciones
       WHERE id = ANY($1::int[]) ORDER BY id FOR UPDATE`,
      [ids]
    );
    const sold = await client.query(
      "SELECT publicacion_id FROM pedido_prendas WHERE publicacion_id = ANY($1::int[])",
      [ids]
    );
    if (products.rowCount !== ids.length || sold.rowCount
        || products.rows.some(product => product.usuario_id === req.usuario.id)) {
      await client.query("ROLLBACK");
      return res.status(409).json({ error: "Una prenda ya no está disponible para comprar. Revisa el carrito." });
    }

    const total = products.rows.reduce((sum, product) => sum + product.precio, 0);
    if (total > 2147483647) {
      await client.query("ROLLBACK");
      return res.status(400).json({ error: "El total del pedido supera el límite permitido." });
    }
    const created = await client.query(
      "INSERT INTO pedidos (comprador_id, clave, total) VALUES ($1, $2, $3) RETURNING id, total",
      [req.usuario.id, clave, total]
    );
    const pedido = created.rows[0];
    await client.query(
      `INSERT INTO pedido_prendas (pedido_id, publicacion_id, titulo, precio)
       SELECT $1, id, titulo, precio FROM publicaciones WHERE id = ANY($2::int[])`,
      [pedido.id, ids]
    );
    await client.query("COMMIT");
    return res.status(201).json(pedido);
  } catch (error) {
    if (client) await client.query("ROLLBACK").catch(() => {});
    return next(error);
  } finally {
    client?.release();
  }
});

module.exports = router;
