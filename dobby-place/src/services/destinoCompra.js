export function destinoCompra(state) {
  const destino = state?.destino;
  return typeof destino === "string" && /^\/(carrito|detalle\/[1-9]\d*)$/.test(destino) ? destino : null;
}
