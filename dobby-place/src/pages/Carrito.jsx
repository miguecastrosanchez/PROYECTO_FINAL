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
        <h1>Pedido registrado</h1>
        <p role="status">Pedido #{pedido.id} · ${Number(pedido.total).toLocaleString("es-CL")} CLP</p>
        <p>Tu pedido quedó guardado. La tienda aún no procesa pagos en línea.</p>
        <Link className="boton-contactar" to="/explorar">Seguir explorando</Link>
      </main>
    );
  }

  return (
    <main className="carrito-page">
      <h1>Mi carrito</h1>
      <p>Revisa las prendas antes de confirmar tu pedido.</p>
      {cargandoProductos && <p role="status">Cargando prendas...</p>}
      {(error || errorProductos) && <p role="alert" className="mensaje-error">{error || errorProductos}</p>}
      {!cargandoProductos && !errorProductos && (prendas.length ? (
        <>
          <ul className="carrito-lista" aria-label="Prendas en el carrito">
            {prendas.map(prenda => (
              <li key={prenda.id}>
                {prenda.titulo ? <ProductImage src={prenda.imagen} alt={prenda.titulo} /> : <span />}
                <div>
                  {prenda.titulo ? <Link to={`/detalle/${prenda.id}`}>{prenda.titulo}</Link> : <strong>Publicación eliminada</strong>}
                  <p>{noDisponible(prenda) ? "Ya no está disponible" : `$${prenda.precio.toLocaleString("es-CL")} CLP`}</p>
                </div>
                <button className="boton-favorito" type="button" disabled={enviando}
                  aria-label={`Quitar ${prenda.titulo || "publicación eliminada"}`} onClick={() => quitar(prenda.id)}>
                  Quitar
                </button>
              </li>
            ))}
          </ul>
          <section className="carrito-total" aria-label="Resumen del pedido">
            <strong>Total: ${total.toLocaleString("es-CL")} CLP</strong>
            <button type="button" className="boton-contactar" onClick={comprar} disabled={!puedeComprar || enviando}>
              {enviando ? "Confirmando..." : "Confirmar pedido"}
            </button>
          </section>
        </>
      ) : <p className="estado-vacio">Tu carrito está vacío. <Link to="/explorar">Explorar prendas</Link></p>)}
    </main>
  );
}

export default Carrito;
