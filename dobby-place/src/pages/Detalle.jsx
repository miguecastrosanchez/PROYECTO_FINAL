import ProductImage from "../components/ProductImage";

import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import { useProducts } from "../context/ProductsContext";
import { useAuth } from "../context/AuthContext";

function Detalle() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const {
    publicaciones,
    agregarFavorito,
    quitarFavorito,
    esFavorito,
    cargandoProductos,
    errorProductos,
  } = useProducts();

  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const publicacion = publicaciones.find(
    (item) => item.id === Number(id)
  );

  if (cargandoProductos) {
    return <main><p>Cargando publicación...</p></main>;
  }

  if (errorProductos) {
    return (
      <main>
        <p role="alert" className="mensaje-error">
          {errorProductos}
        </p>
      </main>
    );
  }

  if (!publicacion) {
    return (
      <main>
        <h1>Publicación no encontrada</h1>
        <Link to="/explorar">Volver a explorar</Link>
      </main>
    );
  }

  const manejarFavorito = async () => {
    if (!usuario) {
      navigate("/login");
      return;
    }

    setError("");
    setGuardando(true);

    try {
      if (esFavorito(publicacion.id)) {
        await quitarFavorito(publicacion.id);
      } else {
        await agregarFavorito(publicacion.id);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <main className="detalle-page">

      <div className="detalle-editorial-ruta">
        <Link to="/explorar">← VOLVER A EXPLORAR</Link>
        <span>DOBBY PLACE / COLECCIÓN</span>
      </div>

      <div className="detalle-contenedor">

        {/* FOTOGRAFÍA */}
        <div className="detalle-imagen">
          <ProductImage
            src={publicacion.imagen}
            alt={publicacion.titulo}
          />
        </div>

        {/* INFORMACIÓN */}
        <section className="detalle-informacion">

          <p className="detalle-etiqueta">
            ESTILO · MOVIMIENTO · COMUNIDAD
          </p>

          <span className="detalle-categoria">
            {publicacion.categoria}
          </span>

          <h1>{publicacion.titulo}</h1>

          <h2 className="detalle-precio">
            ${Number(publicacion.precio).toLocaleString("es-CL")}
          </h2>

          <div className="detalle-atributos">
            <div>
              <span>TALLA</span>
              <strong>{publicacion.talla}</strong>
            </div>

            <div>
              <span>UBICACIÓN</span>
              <strong>{publicacion.lugar || "No informada"}</strong>
            </div>
          </div>

          <div className="detalle-descripcion">
            <h3>DESCRIPCIÓN</h3>
            <p>{publicacion.descripcion}</p>
          </div>

          {error && (
            <p role="alert" className="mensaje-error">
              {error}
            </p>
          )}

          <button
            type="button"
            className="boton-favorito"
            onClick={manejarFavorito}
            disabled={guardando}
          >
            {guardando
              ? "GUARDANDO..."
              : esFavorito(publicacion.id)
                ? "♥ QUITAR DE FAVORITOS"
                : "♡ GUARDAR EN FAVORITOS"}
          </button>

          <p className="detalle-ayuda">
            {usuario
              ? "Guarda tus prendas favoritas para encontrarlas en tu perfil."
              : "Inicia sesión para guardar tus prendas favoritas."}
          </p>

          <p className="detalle-firma">
            DOBBY PLACE — IQUIQUE, CHILE
          </p>

        </section>
      </div>
    </main>
  );
}

export default Detalle;
