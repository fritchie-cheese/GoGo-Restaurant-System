import { useState } from "react";

const EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

function MenuImage({ id, name }) {
  const [tryIndex, setTryIndex] = useState(0);

  if (tryIndex >= EXTENSIONS.length) {
    return <div className="menu-img menu-img-empty">🍽</div>;
  }

  return (
    <img
      className="menu-img"
      src={`/menu/${id}.${EXTENSIONS[tryIndex]}`}
      alt={name}
      loading="lazy"
      onError={() => setTryIndex(tryIndex + 1)}
    />
  );
}

export default MenuImage;