import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductImage from "../components/ProductImage";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/cart";
import { useProducts } from "../context/ProductsContext";
import { api } from "../services/api";

function Carrito() {
  const navigate = useNavigate();
  const { usuario, token, logout } = useAuth();
  const { ids, quitar, vaciar } = useCart();
  const { publicaciones, cargandoProductos, errorProductos, cargarPublicaciones } = useProducts();
  const [pedido, setPedido] = useState(null);
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);
  const enCurso = useRef(false);

  const prendas = ids.map(id => publicaciones.find(item => item.id === id) ?? { id });
  const noDisponible = prenda => !prenda.titulo || prenda.vendida || prenda.usuarioId === Number(usuario.id);
  const total = prendas.reduce((suma, prenda) => suma + (noDisponible(prenda) ? 0 : prenda.precio), 0);
  const puedeComprar = prendas.length > 0 && prendas.every(prenda => !noDisponible(prenda))
    && !cargandoProductos && !errorProductos;

  async function comprar() {
    if (!puedeComprar || !token || enCurso.current) return;
    enCurso.current = true;
    setEnviando(true);
    setError("");
    try {
      const referencia = `dobby-pedido:${usuario.id}:${ids.toSorted((a, b) => a - b).join(",")}`;
      const clave = sessionStorage.getItem(referencia) || crypto.randomUUID();
      sessionStorage.setItem(referencia, clave);
      const confirmado = await api("/api/orders", { method: "POST", token, body: { ids, clave } });
      setPedido(confirmado);
      vaciar();
      sessionStorage.removeItem(referencia);
      cargarPublicaciones().catch(() => {});
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/registro", { replace: true, state: { destino: "/carrito" } });
      } else {
        setError(err.message);
        if (err.status === 409) cargarPublicaciones().catch(() => {});
      }
    } finally {
      enCurso.current = false;
      setEnviando(false);
    }
  }

  if (pedido) {
    return (
      <main className="carrito-page">
        <section className="carrito-mensaje" aria-labelledby="pedido-confirmado">
          <span className="carrito-etiqueta">Pedido #{pedido.id}</span>
          <h1 id="pedido-confirmado">Pedido registrado</h1>
          <p className="carrito-monto" role="status">${Number(pedido.total).toLocaleString("es-CL")} CLP</p>
          <p>Tu pedido quedó guardado. La tienda aún no procesa pagos en línea.</p>
          <Link className="boton-contactar" to="/explorar">Seguir explorando</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="carrito-page">
      <header className="carrito-encabezado">
        <div>
          <h1>Mi carrito</h1>
          <p>Revisa tus prendas antes de confirmar el pedido.</p>
        </div>
        <Link to="/explorar">Volver a explorar <span aria-hidden="true">→</span></Link>
      </header>

      {cargandoProductos && <p role="status">Cargando prendas...</p>}
      {(error || errorProductos) && <p role="alert" className="mensaje-error">{error || errorProductos}</p>}
      {!cargandoProductos && !errorProductos && (prendas.length ? (
        <div className="carrito-contenedor">
          <section className="carrito-prendas" aria-labelledby="carrito-prendas-titulo">
            <h2 id="carrito-prendas-titulo">{prendas.length} {prendas.length === 1 ? "prenda" : "prendas"}</h2>
            <ul className="carrito-lista">
              {prendas.map(prenda => (
                <li key={prenda.id}>
                  {prenda.titulo && (
                    <Link to={`/detalle/${prenda.id}`} className="carrito-foto" aria-label={`Ver ${prenda.titulo}`}>
                      <ProductImage src={prenda.imagen} alt={prenda.titulo} />
                    </Link>
                  )}
                  <div className="carrito-prenda-info">
                    {prenda.titulo ? <Link to={`/detalle/${prenda.id}`}>{prenda.titulo}</Link> : <strong>Publicación eliminada</strong>}
                    {prenda.talla && <p>Talla {prenda.talla} · 1 unidad</p>}
                    <p className="carrito-prenda-precio">
                      {prenda.vendida ? "Vendida" : noDisponible(prenda) ? "No disponible" : `$${prenda.precio.toLocaleString("es-CL")} CLP`}
                    </p>
                  </div>
                  <button type="button" className="carrito-quitar" disabled={enviando}
                    aria-label={`Quitar ${prenda.titulo || "publicación eliminada"}`} onClick={() => quitar(prenda.id)}>
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="carrito-resumen" aria-labelledby="carrito-resumen-titulo">
            <h2 id="carrito-resumen-titulo">Resumen del pedido</h2>
            <div className="carrito-total">
              <span>Total</span>
              <strong>${total.toLocaleString("es-CL")} CLP</strong>
            </div>
            <button type="button" className="boton-contactar" onClick={comprar} disabled={!puedeComprar || enviando}>
              {enviando ? "Confirmando..." : "Confirmar pedido"}
            </button>
            <p>{puedeComprar ? "El pedido se registra sin cobro en línea." : "Quita las prendas no disponibles para poder confirmar."}</p>
          </section>
        </div>
      ) : (
        <section className="carrito-mensaje" aria-labelledby="carrito-vacio">
          <h2 id="carrito-vacio">Tu carrito está vacío</h2>
          <Link className="boton-contactar" to="/explorar">Explorar prendas</Link>
        </section>
      ))}
    </main>
  );
}

export default Carrito;
