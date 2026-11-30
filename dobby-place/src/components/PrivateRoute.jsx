import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function PrivateRoute({ children, crearCuenta = false }) {
  const { usuario, cargandoSesion } = useAuth();
  if (cargandoSesion) return <main><p>Comprobando sesión...</p></main>;
  if (!usuario) {
    return crearCuenta
      ? <Navigate to="/registro" replace state={{ destino: "/carrito" }} />
      : <Navigate to="/login" replace />;
  }
  return children;
}
export default PrivateRoute;
