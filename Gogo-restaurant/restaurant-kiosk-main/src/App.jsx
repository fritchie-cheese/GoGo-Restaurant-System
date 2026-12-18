import React, { useState } from 'react'
import './App.css'

const images = import.meta.glob('./assets/*.png', {
  eager: true,
  query: '?url',
  import: 'default',
})

const getImage = (...names) => {
  for (const name of names) {
    const image = images[`./assets/${name}`]
    if (image) return image
  }
  return null
}

const logo = getImage('logo 1.png')

const chickenRice1Drink = getImage('Chicken and rice with drinks.png')
const chickenRice2Drink = getImage('2 Chicken and rice with drinks.png')

const nuggetsRice = getImage('4 Piece nuggets with rice (1).png')
const nuggetsRiceDrink = getImage('4 nuggets and rice with drinks.png')

const wings6 = getImage('6 piece wings.png')
const wings9 = getImage('9 piece wings.png')
const wings12 = getImage('12 piece wings.png')

const burgerSteakDrink = getImage('Burger steak with drink.png')
const burgerSteakRice = getImage(
  'Burger steak with rice.png',
  'Burger steak with rice .png'
)

const carbonaraDrink = getImage('Carbonara with drinks.png')
const carbonara = getImage('Carbonara.png')

const chickenBurgerDrink = getImage('Chicken burger with drinks.png')
const chickenBurger = getImage('Chicken burger.png')

const chickenFilletDrink = getImage('Chicken fillet with drink.png')
const chickenFilletRice = getImage('Chicken fillet with rice.png')

const chickenRice1 = getImage('Chicken with rice _ 1 piece.png')
const chickenRice2 = getImage('Chicken with rice _2 piece.png')

const chocolateSundae = getImage('Chocolate sundae.png')
const cokeZero = getImage('Coke zero.png')
const coke = getImage('Coke.png')

const doubleCheeseburger = getImage('Double cheese burger.png')
const doubleCheeseburgerDrink = getImage('Double cheeseburger with drinks.png')

const friesDrink = getImage('Fries and drinks (regular & large).png')
const iceCreamFloat = getImage('ice cream float.png')
const icedTea = getImage('Iced tea.png')
const lemonade = getImage('Lemonade.png')

const mangoSundae = getImage('Mango sundae.png')
const pepsi = getImage('Pepsi.png')
const pineappleJuice = getImage('Pineapple juice.png')
const plainSundae = getImage('Plain sundae.png')

const regularLargeFries = getImage('Regular fries & large fries.png')
const rootBeer = getImage('Root beer.png')
const royal = getImage('Royal.png')

const spaghettiChickenDrink = getImage('Spaghetti and chicken with drinks.png')
const spaghettiChicken = getImage('Spaghetti with chicken.png')
const sprite = getImage('Sprite.png')

const sweetSpaghettiDrink = getImage(
  'Sweetspaghetti with drinks.png',
  'Sweet spaghetti with drinks.png',
  'Sweet  spaghetti with drinks.png'
)

const sweetSpaghetti = getImage('Sweet style spaghetti.png')

const strawberrySundae = getImage(
  'StrawberrFy sundae.png',
  'Strawberry sundae.png',
  'Strawbery sundae.png'
)

const waffleIceCream = getImage('Waffle ice cream.png')
const water = getImage('Water.png')

const categories = [
  'All',
  'Rice Meals',
  'Pasta & Noodles',
  'Wings',
  'Fries and Burgers',
  'Dessert',
  'Solo Drinks - Carbonated',
  'Solo Drinks - Non-Carbonated',
]

const menu = [
  // RICE MEALS
  { id: 1, name: 'Chicken and Rice (1 piece, Ala Carte)', category: 'Rice Meals', price: 110 },
  { id: 2, name: 'Chicken and Rice (1 piece, With Drink)', category: 'Rice Meals', price: 130 },
  { id: 3, name: 'Chicken and Rice (2 pieces, Ala Carte)', category: 'Rice Meals', price: 140 },
  { id: 4, name: 'Chicken and Rice (2 pieces, With Drink)', category: 'Rice Meals', price: 170 },
  { id: 5, name: 'Burger Steak and Rice (Ala Carte)', category: 'Rice Meals', price: 99 },
  { id: 6, name: 'Burger Steak and Rice (With Drink)', category: 'Rice Meals', price: 110 },
  { id: 7, name: 'Chicken Fillet and Rice (Ala Carte)', category: 'Rice Meals', price: 99 },
  { id: 8, name: 'Chicken Fillet and Rice (With Drink)', category: 'Rice Meals', price: 110 },
  { id: 9, name: '4pcs Nuggets and Rice (Ala Carte)', category: 'Rice Meals', price: 99 },
  { id: 10, name: '4pcs Nuggets and Rice (With Drink)', category: 'Rice Meals', price: 110 },

  // PASTA AND NOODLES
  { id: 11, name: 'Sweet-Style Spaghetti (Ala Carte)', category: 'Pasta & Noodles', price: 79 },
  { id: 12, name: 'Sweet-Style Spaghetti (With Drink)', category: 'Pasta & Noodles', price: 99 },
  { id: 13, name: 'Spaghetti with 1pc Chicken (Ala Carte)', category: 'Pasta & Noodles', price: 120 },
  { id: 14, name: 'Spaghetti with 1pc Chicken (With Drink)', category: 'Pasta & Noodles', price: 149 },
  { id: 15, name: 'Carbonara (Ala Carte)', category: 'Pasta & Noodles', price: 79 },
  { id: 16, name: 'Carbonara (With Drink)', category: 'Pasta & Noodles', price: 99 },

  // WINGS
  { id: 17, name: 'Wings (6pcs)', category: 'Wings', price: 150, hasFlavor: true },
  { id: 18, name: 'Wings (9pcs)', category: 'Wings', price: 210, hasFlavor: true },
  { id: 19, name: 'Wings (12pcs)', category: 'Wings', price: 260, hasFlavor: true },

  // FRIES AND BURGERS
  { id: 20, name: 'Regular Fries (Ala Carte)', category: 'Fries and Burgers', price: 50 },
  { id: 21, name: 'Regular Fries (With Drink)', category: 'Fries and Burgers', price: 70 },
  { id: 22, name: 'Large Fries (Ala Carte)', category: 'Fries and Burgers', price: 80 },
  { id: 23, name: 'Large Fries (With Drink)', category: 'Fries and Burgers', price: 105 },
  { id: 24, name: 'Double Cheeseburger (Ala Carte)', category: 'Fries and Burgers', price: 160 },
  { id: 25, name: 'Double Cheeseburger (With Drink)', category: 'Fries and Burgers', price: 190 },
  { id: 26, name: 'Chicken Burger (Ala Carte)', category: 'Fries and Burgers', price: 100 },
  { id: 27, name: 'Chicken Burger (With Drink)', category: 'Fries and Burgers', price: 130 },

  // DESSERT
  { id: 28, name: 'Sundae (12oz)', category: 'Dessert', price: 40 },
  { id: 29, name: 'Chocolate Sundae', category: 'Dessert', price: 50 },
  { id: 30, name: 'Strawberry Sundae', category: 'Dessert', price: 50 },
  { id: 31, name: 'Mango Sundae', category: 'Dessert', price: 50 },
  { id: 32, name: 'Ice Cream Float (12oz)', category: 'Dessert', price: 70 },
  { id: 33, name: 'Waffle Ice Cream', category: 'Dessert', price: 150 },

  // SOLO CARBONATED DRINKS
...['Coke', 'Coke Zero', 'Sprite', 'Royal', 'Root Beer', 'Pepsi'].map((drink, index) => ({
  id: 49 + index,
  name: drink,
  category: 'Solo Drinks - Carbonated',
  price: 30,
  drinkType: 'carbonated',
  hasSizeSelection: true,
})),

// SOLO NON-CARBONATED DRINKS
...['Iced Tea', 'Pineapple Juice', 'Lemonade'].map((drink, index) => ({
  id: 55 + index,
  name: drink,
  category: 'Solo Drinks - Non-Carbonated',
  price: 25,
  drinkType: 'non-carbonated',
  hasSizeSelection: true,
})),

{ 
  id: 58,
  name: 'Water',
  category: 'Solo Drinks - Non-Carbonated',
  price: null,
},
]


const getFoodImage = (item) => {
  // RICE MEALS
  if (item.id === 1) return chickenRice1
  if (item.id === 2) return chickenRice1Drink
  if (item.id === 3) return chickenRice2
  if (item.id === 4) return chickenRice2Drink
  if (item.id === 5) return burgerSteakRice
  if (item.id === 6) return burgerSteakDrink
  if (item.id === 7) return chickenFilletRice
  if (item.id === 8) return chickenFilletDrink
  if (item.id === 9) return nuggetsRice
  if (item.id === 10) return nuggetsRiceDrink

  // PASTA AND NOODLES
  if (item.id === 11) return sweetSpaghetti
  if (item.id === 12) return sweetSpaghettiDrink
  if (item.id === 13) return spaghettiChicken
  if (item.id === 14) return spaghettiChickenDrink
  if (item.id === 15) return carbonara
  if (item.id === 16) return carbonaraDrink

  // WINGS
  if (item.id === 17) return wings6
  if (item.id === 18) return wings9
  if (item.id === 19) return wings12

  // FRIES AND BURGERS
  if (item.id === 20 || item.id === 22) return regularLargeFries
  if (item.id === 21 || item.id === 23) return friesDrink
  if (item.id === 24) return doubleCheeseburger
  if (item.id === 25) return doubleCheeseburgerDrink
  if (item.id === 26) return chickenBurger
  if (item.id === 27) return chickenBurgerDrink

  // DESSERTS
  if (item.id === 28) return plainSundae
  if (item.id === 29) return chocolateSundae
  if (item.id === 30) return strawberrySundae
  if (item.id === 31) return mangoSundae
  if (item.id === 32) return iceCreamFloat
  if (item.id === 33) return waffleIceCream

  // CARBONATED DRINKS
  if (item.id === 49) return coke
  if (item.id === 50) return cokeZero
  if (item.id === 51) return sprite
  if (item.id === 52) return royal
  if (item.id === 53) return rootBeer
  if (item.id === 54) return pepsi

  // NON-CARBONATED DRINKS
  if (item.id === 55) return icedTea
  if (item.id === 56) return pineappleJuice
  if (item.id === 57) return lemonade
  if (item.id === 58) return water

  return null
}

const wingFlavors = [
  'BBQ',
  'Buffalo',
  'Garlic Parmesan',
  'Honey Garlic',
  'Teriyaki',
]

function App() {
  const [activeCategory, setActiveCategory] = useState('All')
  const [cart, setCart] = useState([])
  const [showCheckout, setShowCheckout] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [orderConfirmed, setOrderConfirmed] = useState(false)
  const [showFlavorModal, setShowFlavorModal] = useState(false)
const [selectedFlavor, setSelectedFlavor] = useState('')
const [pendingFlavorItem, setPendingFlavorItem] = useState(null)

const [showDrinkModal, setShowDrinkModal] = useState(false)
const [selectedDrink, setSelectedDrink] = useState('')
const [selectedDrinkSize, setSelectedDrinkSize] = useState('')
const carbonatedDrinks = [
  'Coke',
  'Coke Zero',
  'Sprite',
  'Royal',
  'Root Beer',
  'Pepsi',
]

const nonCarbonatedDrinks = [
  'Iced Tea',
  'Pineapple Juice',
  'Lemonade',
]

  const filteredMenu =
    activeCategory === 'All'
      ? menu
      : menu.filter((item) => item.category === activeCategory)

 const addToCart = (item) => {
  if (item.hasFlavor) {
    setPendingFlavorItem(item)
    setSelectedFlavor('')
    setShowFlavorModal(true)
    return
  }

  if (
  item.hasSizeSelection ||
  item.name.includes('With Drink')
) {
    setPendingFlavorItem(item)
    setSelectedDrink('')
    setSelectedDrinkSize('')
    setShowDrinkModal(true)
    return
  }

  setCart((currentCart) => {
    const existing = currentCart.find(
      (cartItem) => cartItem.id === item.id
    )

    if (existing) {
      return currentCart.map((cartItem) =>
        cartItem.id === item.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      )
    }

    return [...currentCart, { ...item, quantity: 1 }]
  })
}

const confirmDrink = () => {
  if (!pendingFlavorItem || !selectedDrinkSize) return

  const isMeal = pendingFlavorItem.category !== 'Solo Drinks - Carbonated' &&
    pendingFlavorItem.category !== 'Solo Drinks - Non-Carbonated'

  if (isMeal && !selectedDrink) return

  const sizePrices = {
    '12oz': 0,
    'Medium (16oz)': 10,
    'Large (22oz)': 15,
  }

  const soloPrices = {
    carbonated: {
      '12oz': 30,
      'Medium (16oz)': 40,
      'Large (22oz)': 45,
    },
    'non-carbonated': {
      '12oz': 25,
      'Medium (16oz)': 35,
    },
  }

  const isSolo = !isMeal
  const drinkName = isSolo ? pendingFlavorItem.name : selectedDrink
  const drinkType = pendingFlavorItem.drinkType ||
    (['Coke', 'Coke Zero', 'Sprite', 'Royal', 'Root Beer', 'Pepsi'].includes(drinkName)
      ? 'carbonated'
      : 'non-carbonated')

  const addedPrice = isSolo
    ? soloPrices[drinkType][selectedDrinkSize]
    : sizePrices[selectedDrinkSize]

  const selectedItem = {
    ...pendingFlavorItem,
    id: `${pendingFlavorItem.id}-${drinkName}-${selectedDrinkSize}`,
    name: isSolo
      ? `${drinkName} (${selectedDrinkSize})`
      : `${pendingFlavorItem.name} - ${drinkName} (${selectedDrinkSize})`,
    price: isSolo
      ? addedPrice
      : pendingFlavorItem.price + addedPrice,
  }

  setCart((currentCart) => {
    const existing = currentCart.find(
      (cartItem) => cartItem.id === selectedItem.id
    )

    if (existing) {
      return currentCart.map((cartItem) =>
        cartItem.id === selectedItem.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      )
    }

    return [...currentCart, { ...selectedItem, quantity: 1 }]
  })

  setShowDrinkModal(false)
  setSelectedDrink('')
  setSelectedDrinkSize('')
  setPendingFlavorItem(null)
}

const confirmFlavor = () => {
  if (!selectedFlavor || !pendingFlavorItem) return

  const selectedItem = {
    ...pendingFlavorItem,
    name: `${pendingFlavorItem.name} - ${selectedFlavor}`,
    id: `${pendingFlavorItem.id}-${selectedFlavor}`
  }

  setCart((currentCart) => {
    const existing = currentCart.find(
      (cartItem) => cartItem.id === selectedItem.id
    )

    if (existing) {
      return currentCart.map((cartItem) =>
        cartItem.id === selectedItem.id
          ? { ...cartItem, quantity: cartItem.quantity + 1 }
          : cartItem
      )
    }

    return [...currentCart, { ...selectedItem, quantity: 1 }]
  })

  setShowFlavorModal(false)
  setSelectedFlavor('')
  setPendingFlavorItem(null)
}

  const changeQuantity = (id, amount) => {
    setCart((currentCart) =>
      currentCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    )
  }

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return (
    <div className="kiosk">
      <header className="kiosk-header">
        <div className="brand">
  <img src={logo} alt="GoGo Logo" className="brand-logo" />
  <p>Good mood, Good plate.</p>
</div>
        <div className="header-label">RESTAURANT KIOSK</div>
      </header>

      <main className="kiosk-content">
  {!showCheckout && (
    <>
        <section className="menu-section">
          <div className="welcome">
            <h2>What would you like to eat?</h2>
            <p>Choose your favorites and add them to your order.</p>
          </div>

          <nav className="categories">
            {categories.map((category) => (
              <button
                key={category}
                className={activeCategory === category ? 'active' : ''}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </nav>

          <div className="menu-grid">
            {filteredMenu.map((item) => (
              <article className="menu-card" key={item.id}>
                <div className="food-placeholder">
  {getFoodImage(item) ? (
    <img src={getFoodImage(item)} alt={item.name} />
  ) : (
    '🍽️'
  )}
</div>
                <div className="menu-card-info">
                  <h3>{item.name}</h3>
                  <p>
                    {item.price === null
                      ? 'Price not set'
                      : `₱${item.price.toFixed(2)}`}
                  </p>
                  {item.hasFlavor && <small>Choose your flavor when adding.</small>}
                  <button
                    onClick={() => addToCart(item)}
                    disabled={item.price === null}
                  >
                    + Add to Order
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="cart-section">
          <h2>Your Order</h2>
          <p className="cart-count">{totalItems} item(s)</p>

          {cart.length === 0 ? (
            <div className="empty-cart">
              <span>🛒</span>
              <p>Your cart is empty.</p>
              <small>Add something delicious!</small>
            </div>
          ) : (
            <div className="cart-items">
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <div>
                    <h4>{item.name}</h4>
                    <p>₱{(item.price * item.quantity).toFixed(2)}</p>
                  </div>

                  <div className="quantity-controls">
                    <button onClick={() => changeQuantity(item.id, -1)}>
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)}>
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="cart-total">
            <span>Total</span>
            <strong>₱{totalPrice.toFixed(2)}</strong>
          </div>

          <button
  className="checkout-button"
  disabled={cart.length === 0}
  onClick={() => setShowCheckout(true)}
>
  Proceed to Checkout
</button>
                      </aside>
    </>
  )}

  {showCheckout && (
          <section className="checkout-section">
            <h2>Checkout</h2>
            <p>Please review your order before confirming.</p>

            <div className="checkout-customer">
              <label htmlFor="customerName">Customer Name</label>
              <input
                id="customerName"
                type="text"
                placeholder="Enter your name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>

            <div className="checkout-summary">
              <h3>Order Summary</h3>

              {cart.map((item) => (
                <div className="checkout-item" key={item.id}>
                  <span>{item.name} × {item.quantity}</span>
                  <strong>₱{(item.price * item.quantity).toFixed(2)}</strong>
                </div>
              ))}

              <div className="checkout-total">
                <strong>Total</strong>
                <strong>₱{totalPrice.toFixed(2)}</strong>
              </div>
            </div>

            <div className="checkout-actions">
              <button
                className="back-button"
                onClick={() => setShowCheckout(false)}
              >
                Back to Menu
              </button>

              <button
                className="checkout-button"
                disabled={!customerName.trim()}
                onClick={() => setOrderConfirmed(true)}
              >
                Confirm Order
              </button>
            </div>
                    </section>
        )}


{orderConfirmed && (
  <div className="confirmation-overlay">
    <section className="confirmation-section">
      <div className="confirmation-icon">✓</div>

      <h2>Thank You, {customerName}!</h2>

      <p>Your order has been received.</p>
      <p>Please proceed to the cashier for payment.</p>

      <h3>Order Total: ₱{totalPrice.toFixed(2)}</h3>

      <button
        className="checkout-button"
        onClick={() => {
          setOrderConfirmed(false)
          setShowCheckout(false)
          setCustomerName('')
          setCart([])
        }}
      >
        Done
      </button>
    </section>
  </div>
)}

{showFlavorModal && (
  <div className="flavor-overlay">
    <div className="flavor-modal">
      <h2>Choose Your Flavor</h2>
      <p>Select one flavor for your wings.</p>

      <div className="flavor-options">
        {wingFlavors.map((flavor) => (
          <label
            key={flavor}
            className={`flavor-option ${
              selectedFlavor === flavor ? 'selected' : ''
            }`}
          >
            <input
              type="radio"
              name="wingFlavor"
              value={flavor}
              checked={selectedFlavor === flavor}
              onChange={() => setSelectedFlavor(flavor)}
            />
            <span>{flavor}</span>
          </label>
        ))}
      </div>

      <div className="flavor-actions">
        <button
          className="flavor-cancel"
          onClick={() => {
            setShowFlavorModal(false)
            setSelectedFlavor('')
            setPendingFlavorItem(null)
          }}
        >
          Cancel
        </button>

        <button
          className="flavor-confirm"
          disabled={!selectedFlavor}
          onClick={confirmFlavor}
        >
          Add to Order
        </button>
      </div>
    </div>
  </div>
)}

{showDrinkModal && (
  <div className="flavor-overlay">
    <div className="flavor-modal">
      <h2>
        {pendingFlavorItem?.name.includes('With Drink')
          ? 'Choose Your Drink'
          : 'Choose Drink Size'}
      </h2>

      {/* MEAL DRINK SELECTION */}
      {pendingFlavorItem?.name.includes('With Drink') && (
        <>
          <p>Select your preferred drink.</p>

          <div className="flavor-options">
            <h3>Carbonated Drinks</h3>

            {carbonatedDrinks.map((drink) => (
              <label key={drink} className="flavor-option">
                <input
                  type="radio"
                  name="selectedDrink"
                  value={drink}
                  checked={selectedDrink === drink}
                  onChange={() => {
                    setSelectedDrink(drink)
                    setSelectedDrinkSize('')
                  }}
                />
                <span>{drink}</span>
              </label>
            ))}

            <h3>Non-Carbonated Drinks</h3>

            {nonCarbonatedDrinks.map((drink) => (
              <label key={drink} className="flavor-option">
                <input
                  type="radio"
                  name="selectedDrink"
                  value={drink}
                  checked={selectedDrink === drink}
                  onChange={() => {
                    setSelectedDrink(drink)
                    setSelectedDrinkSize('')
                  }}
                />
                <span>{drink}</span>
              </label>
            ))}
          </div>
        </>
      )}

      {/* DRINK SIZE SELECTION */}
      {(
        !pendingFlavorItem?.name.includes('With Drink') ||
        selectedDrink
      ) && (
        <>
          <p>Select your drink size.</p>

          <div className="flavor-options">
            {(
              pendingFlavorItem?.name.includes('With Drink')
                ? carbonatedDrinks.includes(selectedDrink)
                  ? ['12oz', 'Medium (16oz)', 'Large (22oz)']
                  : ['12oz', 'Medium (16oz)']
                : pendingFlavorItem?.drinkType === 'carbonated'
                  ? ['12oz', 'Medium (16oz)', 'Large (22oz)']
                  : ['12oz', 'Medium (16oz)']
            ).map((size) => (
              <label key={size} className="flavor-option">
                <input
                  type="radio"
                  name="drinkSize"
                  value={size}
                  checked={selectedDrinkSize === size}
                  onChange={() => setSelectedDrinkSize(size)}
                />
                <span>{size}</span>
              </label>
            ))}
          </div>
        </>
      )}

      {/* POPUP BUTTONS */}
      <div className="flavor-actions">
        <button
          className="flavor-cancel"
          onClick={() => {
            setShowDrinkModal(false)
            setSelectedDrink('')
            setSelectedDrinkSize('')
            setPendingFlavorItem(null)
          }}
        >
          Cancel
        </button>

        <button
          className="flavor-confirm"
          disabled={
            !selectedDrinkSize ||
            (
              pendingFlavorItem?.name.includes('With Drink') &&
              !selectedDrink
            )
          }
          onClick={confirmDrink}
        >
          Add to Order
        </button>
      </div>
  </div>
  </div>
)}

      </main>
    </div>
  )
}

export default App
