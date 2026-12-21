import { useEffect, useState } from "react";
import { menuItems as localMenu } from "./menuData.js";
import { findImage } from "./menuImages.js";
import { fetchMenu } from "./api.js";
import "./MenuStock.css";

const DRINKS = [
  "Coke Zero", "Coke", "Pepsi", "Sprite", "Royal",
  "Root Beer", "Iced Tea", "Lemonade", "Pineapple Juice",
];
const SIZE_LABELS = { REG: "Regular", M: "Medium", L: "Large" };
const CATEGORY_ORDER = [
  "Rice Meals", "Pasta & Noodles", "Wings",
  "Fries & Burgers", "Dessert", "Drinks", "Other",
];

function norm(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
}

function categoryOf(name) {
  const n = name.toLowerCase();
  if (n.includes("burger steak") || n.includes("rice")) return "Rice Meals";
  if (n.includes("spaghetti") || n.includes("carbonara")) return "Pasta & Noodles";
  if (n.includes("fries") || n.includes("burger")) return "Fries & Burgers";
  if (n.includes("sundae") || n.includes("float") || n.includes("waffle")) return "Dessert";
  return "Other";
}

// Backend items (one row per variant) -> one card per dish
function buildMenu(items) {
  const foods = new Map();
  const drinks = new Map();
  const wings = new Map();
  const withDrink = [];

  items.forEach((it) => {
    const name = it.item_name || it.item_code;
    const price = Number(it.price) || 0;
    const qty = it.actual_qty ?? it.stock_qty ?? it.qty;

    const w = name.match(/^Wings-(\d+)PCS-(.+)$/i);
    if (w) {
      if (!wings.has(w[1])) {
        wings.set(w[1], {
          id: "wings" + w[1],
          name: `Wings (${w[1]} pcs)`,
          category: "Wings",
          price,
          flavors: [],
          qty,
        });
      }
      wings.get(w[1]).flavors.push(w[2]);
      return;
    }

    const d = name.match(/^(.+)-(REG|M|L)$/i);
    if (d && DRINKS.some((x) => norm(x) === norm(d[1]))) {
      if (!drinks.has(d[1])) {
        drinks.set(d[1], { id: "drink" + norm(d[1]), name: d[1], category: "Drinks", sizes: [], qty });
      }
      drinks.get(d[1]).sizes.push({ label: SIZE_LABELS[d[2].toUpperCase()], price });
      return;
    }

    const wd = name.match(/^(.+?)\s+with\s+drinks?$/i);
    if (wd) {
      withDrink.push([norm(wd[1]), price]);
      return;
    }

    foods.set(norm(name), { id: it.item_code, name, category: categoryOf(name), price, qty });
  });

  withDrink.forEach(([k, p]) => {
    const f = foods.get(k);
    if (f) f.priceWithDrink = p;
  });

  return [...foods.values(), ...wings.values(), ...drinks.values()];
}

function stockLabel(qty) {
  if (qty === undefined || qty === null) return { text: "Stock: —", color: "#8d6e63" };
  if (qty <= 0) return { text: "Out of stock", color: "#E63946" };
  if (qty <= 5) return { text: `Low stock (${qty})`, color: "#F28C28" };
  return { text: `In stock (${qty})`, color: "#2E7D32" };
}

function Photo({ url, name }) {
  if (!url) return <div className="menu-img menu-img-empty">🍽</div>;
  return <img className="menu-img" src={url} alt={name} loading="lazy" />;
}

function MenuStock({ stock = {} }) {
  const [menu, setMenu] = useState(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    let stop = false;
    fetchMenu()
      .then((items) => {
        if (!stop) setMenu(buildMenu(items));
      })
      .catch(() => {
        if (stop) return;
        setOffline(true);
        setMenu(
          localMenu.map((i) => ({
            id: i.id,
            name: i.name,
            category: i.category,
            price: i.price,
            priceWithDrink: i.priceWithDrink || undefined,
          }))
        );
      });
    return () => { stop = true; };
  }, []);

  if (!menu) {
    return (
      <section className="tx-wrap">
        <p>Loading menu...</p>
      </section>
    );
  }

  const categories = CATEGORY_ORDER.filter((c) => menu.some((m) => m.category === c));

  return (
    <section className="tx-wrap">
      <div className="tx-heading">
        <h2>Menu, Prices & Stock</h2>
        <p>
          {offline
            ? "Backend not reachable. Showing the saved menu."
            : "Live menu from the backend. A dash means no stock data yet."}
        </p>
      </div>

      {categories.map((cat) => (
        <div key={cat} style={{ marginBottom: 22 }}>
          <h3 style={{ color: "#3E2723" }}>{cat}</h3>
          <div className="menu-grid">
            {menu
              .filter((m) => m.category === cat)
              .map((m) => {
                const s = stockLabel(m.qty ?? stock[m.name]);
                const photo =
                  m.category === "Drinks"
                    ? findImage(["carb", "noncarb"], m.name)
                    : findImage(["ala"], m.name) || findImage(["other"], m.name);
                return (
                  <div className="menu-card" key={m.id}>
                    <Photo url={photo} name={m.name} />
                    <div className="menu-card-body">
                      <div className="menu-card-name">{m.name}</div>

                      {m.sizes ? (
                        m.sizes.map((z) => (
                          <div className="menu-card-drink" key={z.label}>
                            {z.label}: ₱{z.price}
                          </div>
                        ))
                      ) : (
                        <div className="menu-card-price">₱{m.price}</div>
                      )}

                      {m.priceWithDrink && (
                        <div className="menu-card-drink">With drink: ₱{m.priceWithDrink}</div>
                      )}
                      {m.flavors && (
                        <div className="menu-card-drink">Flavors: {m.flavors.join(", ")}</div>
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
    </section>
  );
}

export default MenuStock;