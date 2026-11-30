import { Link } from "react-router-dom";
import ProductImage from "./ProductImage";

function ProductCard({ publicacion, detalleLabel = "Ver detalle", children }) {
  const { id, imagen, titulo, precio, talla, categoria, lugar, vendida } = publicacion;
  const detalle = `/detalle/${id}`;

  return (
    <article className="product-card">
      <Link to={detalle} className="product-foto" aria-label={`Ver publicación de ${titulo}`}>
        <ProductImage src={imagen} alt={titulo} lazy />
        <span className="product-categoria">{categoria}</span>
        {vendida && <span className="prenda-vendida">Vendida</span>}
      </Link>

      <div className="product-info">

        <h3>{titulo}</h3>
        <p className="product-precio">${precio.toLocaleString("es-CL")}</p>
        <span className="product-talla">Talla: {talla}{lugar && ` · ${lugar}`}</span>

        <Link to={detalle} className="product-detalle">
          {detalleLabel} <span aria-hidden="true">→</span>
        </Link>

        {children}
      </div>
    </article>
  );
}

export default ProductCard;
