import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useProducts } from "../context/ProductsContext";

const categorias = ["Todas", "Poleras", "Polerones", "Shorts"];

function Explorar() {
  const [categoria, setCategoria] = useState("Todas");
  const { publicaciones, cargandoProductos, errorProductos } = useProducts();
  const { hash, key } = useLocation();
  const filtros = useRef(null);

  useEffect(() => {
    if (hash !== "#categorias") return;
    filtros.current.focus({ preventScroll: true });
    filtros.current.scrollIntoView({ block: "start" });
  }, [hash, key]);

  const publicacionesFiltradas = publicaciones.filter(
    (publicacion) => categoria === "Todas" || publicacion.categoria === categoria
  );

  return (
    <main className="explorar-page">
      <header className="catalogo-cabecera">
        <h1>Explora a tu ritmo.</h1>
        <p>Encuentra ropa cómoda para moverte con tu mascota.</p>
      </header>

      <div id="categorias" ref={filtros} tabIndex={-1} className="filtros" role="group" aria-label="Categorías">
        {categorias.map((item) => (
          <button
            key={item}
            type="button"
            className="filtro"
            aria-pressed={categoria === item}
            onClick={() => setCategoria(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {cargandoProductos && <p role="status">Cargando prendas...</p>}
      {errorProductos && <p role="alert" className="mensaje-error">{errorProductos}</p>}
      {!cargandoProductos && !errorProductos && publicacionesFiltradas.length === 0 && (
        <p className="estado-vacio" role="status">Aún no hay prendas en esta categoría.</p>
      )}
      {publicacionesFiltradas.length > 0 && (
        <div className="productos-grid">
          {publicacionesFiltradas.map((publicacion) => (
            <ProductCard key={publicacion.id} publicacion={publicacion} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Explorar;
