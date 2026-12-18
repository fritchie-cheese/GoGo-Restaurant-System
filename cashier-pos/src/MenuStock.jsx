import { menuItems, drinkTypes } from "./menuData.js";
import { findImage, imageCount } from "./menuImages.js";
import "./MenuStock.css";

function stockLabel(qty) {
  if (qty === undefined) return { text: "Stock: —", color: "#8d6e63" };
  if (qty <= 0) return { text: "Out of stock", color: "#E63946" };
  if (qty <= 5) return { text: `Low stock (${qty})`, color: "#F28C28" };
  return { text: `In stock (${qty})`, color: "#2E7D32" };
}

function Photo({ url, name, small }) {
  if (!url) {
    return <div className={small ? "menu-img menu-img-small menu-img-empty" : "menu-img menu-img-empty"}>🍽</div>;
  }
  return (
    <img
      className={small ? "menu-img menu-img-small" : "menu-img"}
      src={url}
      alt={name}
      loading="lazy"
    />
  );
}

function mainImage(item) {
  return (
    findImage(["ala"], item.name, item.id) ||
    findImage(["other"], item.name, item.id)
  );
}

function MenuStock({ stock }) {
  const categories = [...new Set(menuItems.map((i) => i.category))];
  const missing = menuItems.filter((i) => !mainImage(i)).map((i) => i.name);

  return (
    <section className="tx-wrap">
      <div className="tx-heading">
        <h2>Menu, Prices & Stock</h2>
        <p>Stock comes from the backend. A dash means no stock data yet.</p>
      </div>

      <div className="menu-note">
        📷 Photos found: {imageCount}.
        {missing.length > 0
          ? ` No photo matched for: ${missing.join(", ")}. Rename those files to the exact item name or its number.`
          : " Every food item has a photo."}
      </div>

      {categories.map((cat) => (
        <div key={cat} style={{ marginBottom: 22 }}>
          <h3 style={{ color: "#3E2723" }}>{cat}</h3>
          <div className="menu-grid">
            {menuItems
              .filter((i) => i.category === cat)
              .map((i) => {
                const s = stockLabel(stock[i.name]);
                const withDrinkImg = findImage(["withdrink"], i.name, i.id);
                return (
                  <div className="menu-card" key={i.id}>
                    <Photo url={mainImage(i)} name={i.name} />
                    <div className="menu-card-body">
                      <div className="menu-card-name">{i.name}</div>
                      <div className="menu-card-price">₱{i.price}</div>
                      {i.priceWithDrink && (
                        <div className="menu-card-drink">
                          With drink: ₱{i.priceWithDrink}
                        </div>
                      )}
                      {withDrinkImg && (
                        <Photo url={withDrinkImg} name={i.name + " with drink"} small />
                      )}
                      <div className="menu-card-stock" style={{ color: s.color }}>
                        {s.text}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      ))}

      <h3 style={{ color: "#3E2723" }}>Drinks</h3>
      {Object.entries(drinkTypes).map(([key, type]) => (
        <div key={key} style={{ marginBottom: 18 }}>
          <h4 style={{ color: "#3E2723", margin: "8px 0 4px" }}>{type.label}</h4>
          <p className="menu-card-drink">
            Solo: {type.sizes.map((s) => `${s.name} ₱${s.soloPrice}`).join("  |  ")}
            <br />
            With a meal: {type.sizes.map((s) => (s.mealExtra ? `${s.name} +₱${s.mealExtra}` : `${s.name} included`)).join("  |  ")}
          </p>
          <div className="menu-grid">
            {type.choices.map((c) => (
              <div className="menu-card" key={c}>
                <Photo
                  url={findImage([key === "carbonated" ? "carb" : "noncarb"], c)}
                  name={c}
                  small
                />
                <div className="menu-card-body">
                  <div className="menu-card-name">{c}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

export default MenuStock;