
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/cart";

function IconoUsuario({ agregar = false }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Detalle rosa sobre la cabeza */}
      <path
        d="M10 10a6 6 0 0 1 12 0"
        stroke="#C98B90"
        strokeWidth="2.2"
      />

      <circle cx="16" cy="12" r="5" />
      <path d="M6 28v-2a10 10 0 0 1 20 0v2" />

      {agregar && (
        <path
          d="M26 8v9M21.5 12.5h9"
          stroke="#C98B90"
          strokeWidth="2.5"
        />
      )}
    </svg>
  );
}

function IconoSalir() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18 5H7a3 3 0 0 0-3 3v16a3 3 0 0 0 3 3h11" />
      <path d="M14 16h15M23 10l6 6-6 6" stroke="#C98B90" />
    </svg>
  );
}

function Navbar() {
  const { usuario, logout } = useAuth();
  const { ids } = useCart();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navbar-dobby" aria-label="Navegación principal">

      {/* IDENTIDAD */}
      <Link to="/" className="logo" aria-label="DOBBY PLACE - Inicio">
        <span className="logo-icono" aria-hidden="true">
          <img src="/assets/logo-dobby.png" alt="" className="logo-perro" />
          <img src="/assets/logo-dobby.png" alt="" className="logo-techo" />
        </span>

        <span className="logo-texto">
          DOBBY<span>PLACE.</span>
        </span>
      </Link>

      {/* NAVEGACIÓN */}
      <div className="navbar-links">
        <NavLink to="/explorar">
          EXPLORAR
        </NavLink>

        <span className="navbar-divisor" aria-hidden="true" />

        <Link to="/explorar#categorias">
          CATEGORÍAS
        </Link>
      </div>

      {/* SESIÓN */}
      <div className="navbar-usuarios">
        {usuario ? (
          <>
            <Link to="/carrito" className="nav-icono nav-carrito" aria-label={`Carrito${ids.length ? `, ${ids.length} ${ids.length === 1 ? "prenda" : "prendas"}` : ""}`} title="Carrito">
              <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 5h4l3 15h15l3-11H8" />
                <circle cx="13" cy="26" r="2" />
                <circle cx="23" cy="26" r="2" />
              </svg>
              {ids.length > 0 && <span aria-hidden="true">{ids.length}</span>}
            </Link>
            <Link
              to="/publicar"
              className="nav-publicar"
              aria-label="Crear publicación"
              title="Crear publicación"
            >
              +
            </Link>

            <span className="nav-nombre">
              {usuario.nombre?.trim().split(/\s+/)[0] || "Mi perfil"}
            </span>

            <Link
              to="/perfil"
              className="nav-icono"
              title="Mi perfil"
              aria-label="Mi perfil"
            >
              <IconoUsuario />
            </Link>

            <button
              type="button"
              className="nav-icono nav-salir"
              onClick={cerrarSesion}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
            >
              <IconoSalir />
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="nav-icono"
              title="Iniciar sesión"
              aria-label="Iniciar sesión"
            >
              <IconoUsuario />
            </Link>

            <Link
              to="/registro"
              className="nav-icono"
              title="Crear cuenta"
              aria-label="Crear cuenta"
            >
              <IconoUsuario agregar />
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
