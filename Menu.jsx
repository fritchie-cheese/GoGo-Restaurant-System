import { menuItems, drinkTypes } from "./menuData";

function Menu() {
  const categories = [...new Set(menuItems.map((item) => item.category))];

  return (
    <section style={{ padding: "16px" }}>
      <h2>Menu</h2>

      {categories.map((category) => (
        <div key={category} style={{ marginBottom: "16px" }}>
          <h3>{category}</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ textAlign: "left" }}>Item</th>
                <th style={{ textAlign: "right" }}>Ala Carte</th>
                <th style={{ textAlign: "right" }}>With Drink</th>
              </tr>
            </thead>
            <tbody>
              {menuItems
                .filter((item) => item.category === category)
                .map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td style={{ textAlign: "right" }}>₱{item.price}</td>
                    <td style={{ textAlign: "right" }}>
                      {item.priceWithDrink ? `₱${item.priceWithDrink}` : "-"}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ))}

      <h3>Drinks</h3>
      {Object.values(drinkTypes).map((type) => (
        <p key={type.label}>
          <strong>{type.label}:</strong> {type.choices.join(", ")}
          <br />
          {type.sizes.map((s) => `${s.name} ₱${s.soloPrice}`).join(" | ")}
        </p>
      ))}
    </section>
  );
}

export default Menu;