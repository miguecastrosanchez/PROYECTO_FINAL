import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import { useProducts } from "../context/ProductsContext";

function Perfil() {
  const navigate = useNavigate();
  const { usuario, logout } = useAuth();
  const { publicaciones, favoritos, eliminarPublicacion, cargandoProductos, errorProductos } = useProducts();
  const [error, setError] = useState("");

  const misPublicaciones = publicaciones.filter(
    (publicacion) => publicacion.usuarioId === Number(usuario?.id)
  );
  const publicacionesFavoritas = publicaciones.filter(
    (publicacion) => favoritos.includes(publicacion.id)
  );

  const cerrarSesion = () => {
    logout();
    navigate("/");
  };

  const manejarEliminar = async (id) => {
    if (!window.confirm("¿Estás seguro de que deseas eliminar esta publicación?")) return;
    setError("");
    try {
      await eliminarPublicacion(id);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!usuario) {
    return (
      <main>
        <h1>Mi perfil</h1>
        <p>Debes iniciar sesión para ver tu perfil.</p>
        <Link to="/login">Iniciar sesión</Link>
      </main>
    );
  }

  return (
    <main className="perfil-page">
      <header className="perfil-cabecera">
        <h1>Mi perfil</h1>
        <p className="perfil-nombre">{usuario.nombre}</p>
        <p>{usuario.email}</p>
      </header>

      {error && <p role="alert" className="mensaje-error">{error}</p>}
      {errorProductos && <p role="alert" className="mensaje-error">{errorProductos}</p>}
      {cargandoProductos && <p role="status">Cargando publicaciones...</p>}

      <section className="perfil-seccion" aria-labelledby="mis-publicaciones">
        <div className="perfil-seccion-cabecera">
          <h2 id="mis-publicaciones">Mis publicaciones</h2>
          <Link to="/publicar" className="boton-contactar">
            + Crear nueva publicación
          </Link>
        </div>

        {!cargandoProductos && !errorProductos && misPublicaciones.length === 0 && (
          <p className="estado-vacio">Todavía no has publicado ninguna prenda.</p>
        )}
        {misPublicaciones.length > 0 && (
          <div className="productos-grid">
            {misPublicaciones.map((publicacion) => (
              <ProductCard key={publicacion.id} publicacion={publicacion} detalleLabel="Ver publicación">
                <div className="acciones-publicacion">
                  <Link to={`/editar/${publicacion.id}`} className="boton-editar">Editar</Link>
                  <button type="button" className="boton-eliminar" onClick={() => manejarEliminar(publicacion.id)}>
                    Eliminar
                  </button>
                </div>
              </ProductCard>
            ))}
          </div>
        )}
      </section>

      <section className="perfil-seccion" aria-labelledby="mis-favoritos">
        <h2 id="mis-favoritos">Mis favoritos</h2>
        {!cargandoProductos && !errorProductos && publicacionesFavoritas.length === 0 && (
          <p className="estado-vacio">Todavía no tienes publicaciones favoritas.</p>
        )}
        {publicacionesFavoritas.length > 0 && (
          <div className="productos-grid">
            {publicacionesFavoritas.map((publicacion) => (
              <ProductCard key={publicacion.id} publicacion={publicacion} detalleLabel="Ver publicación" />
            ))}
          </div>
        )}
      </section>

      <button type="button" className="boton-favorito" onClick={cerrarSesion}>
        Cerrar sesión
      </button>
    </main>
  );
}

export default Perfil;
