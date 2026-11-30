import { useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { CartContext } from "./cart";

function CartSession({ children, usuarioId }) {
  const clave = `dobby-carrito:${usuarioId}`;
  const [ids, setIds] = useState(() => {
    if (!usuarioId) return [];
    try {
      const datos = JSON.parse(sessionStorage.getItem(clave));
      return Array.isArray(datos)
        ? [...new Set(datos.filter(id => Number.isSafeInteger(id) && id > 0))].slice(0, 30)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (usuarioId) sessionStorage.setItem(clave, JSON.stringify(ids));
  }, [clave, ids, usuarioId]);

  const agregar = (id) => {
    if (usuarioId) setIds(actual => actual.includes(id) || actual.length >= 30 ? actual : [...actual, id]);
  };
  const quitar = (id) => setIds(actual => actual.filter(item => item !== id));
  const vaciar = () => setIds([]);

  return <CartContext.Provider value={{ ids, agregar, quitar, vaciar }}>{children}</CartContext.Provider>;
}

export default function CartProvider({ children }) {
  const { usuario } = useAuth();
  return <CartSession key={usuario?.id ?? "visitante"} usuarioId={usuario?.id}>{children}</CartSession>;
}
