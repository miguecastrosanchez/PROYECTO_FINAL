import { useState } from "react";
import { imagenPorDefecto } from "../services/api";

function ProductImage({ src, alt, lazy = false }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src?.trim() || src === imagenPorDefecto || src === failedSrc) {
    return (
      <div className="product-imagen product-imagen-respaldo" role="img" aria-label={`Sin foto de ${alt}`}>
        Sin foto
      </div>
    );
  }

  return (
    <img
      className="product-imagen"
      src={src}
      alt={alt}
      loading={lazy ? "lazy" : undefined}
      onError={() => setFailedSrc(src)}
    />
  );
}

export default ProductImage;
