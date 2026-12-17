// ===================== GoGo MENU & PRICES =====================
// price          = ala carte price
// priceWithDrink = price when ordered as a meal with a drink
//                  (null = no meal option)
// To change a price, edit the number and press Ctrl + S.
// ==============================================================

export const menuItems = [
  // ---------- RICE MEALS ----------
  { id: 1, category: "Rice Meals", name: "Chicken and Rice (1 pc)", price: 110, priceWithDrink: 130 },
  { id: 2, category: "Rice Meals", name: "Chicken and Rice (2 pc)", price: 140, priceWithDrink: 170 },
  { id: 3, category: "Rice Meals", name: "Burger Steak and Rice", price: 99, priceWithDrink: 110 },
  { id: 4, category: "Rice Meals", name: "Chicken Fillet and Rice", price: 99, priceWithDrink: 110 },
  { id: 5, category: "Rice Meals", name: "4pcs Nuggets and Rice", price: 99, priceWithDrink: 110 },

  // ---------- PASTA & NOODLES ----------
  { id: 6, category: "Pasta & Noodles", name: "Sweet-Style Spaghetti", price: 79, priceWithDrink: 99 },
  { id: 7, category: "Pasta & Noodles", name: "Spaghetti with 1pc Chicken", price: 120, priceWithDrink: 149 },
  { id: 8, category: "Pasta & Noodles", name: "Carbonara", price: 79, priceWithDrink: 99 },

  // ---------- WINGS ----------
  { id: 9, category: "Wings", name: "Wings (6 pcs)", price: 150, priceWithDrink: null },
  { id: 10, category: "Wings", name: "Wings (9 pcs)", price: 210, priceWithDrink: null },
  { id: 11, category: "Wings", name: "Wings (12 pcs)", price: 260, priceWithDrink: null },

  // ---------- FRIES & BURGERS ----------
  { id: 12, category: "Fries & Burgers", name: "Regular Fries", price: 50, priceWithDrink: 70 },
  { id: 13, category: "Fries & Burgers", name: "Large Fries", price: 80, priceWithDrink: 105 },
  { id: 14, category: "Fries & Burgers", name: "Double Cheeseburger", price: 160, priceWithDrink: 190 },
  { id: 15, category: "Fries & Burgers", name: "Chicken Burger", price: 100, priceWithDrink: 130 },

  // ---------- DESSERT ----------
  { id: 16, category: "Dessert", name: "Sundae (12oz)", price: 40, priceWithDrink: null },
  { id: 17, category: "Dessert", name: "Chocolate Sundae", price: 50, priceWithDrink: null },
  { id: 18, category: "Dessert", name: "Strawberry Sundae", price: 50, priceWithDrink: null },
  { id: 19, category: "Dessert", name: "Mango Sundae", price: 50, priceWithDrink: null },
  { id: 20, category: "Dessert", name: "Ice Cream Float (12oz)", price: 70, priceWithDrink: null },
  { id: 21, category: "Dessert", name: "Waffle Ice Cream", price: 150, priceWithDrink: null },
];

// ---------- WING FLAVORS ----------
export const wingFlavors = [
  "BBQ",
  "Buffalo",
  "Garlic Parmesan",
  "Honey Garlic",
  "Teriyaki",
];

// ---------- DRINKS ----------
// mealExtra = extra charge when the drink comes WITH A MEAL
// soloPrice = full price when the drink is bought ALONE
export const drinkTypes = {
  carbonated: {
    label: "Carbonated",
    choices: ["Coke", "Coke Zero", "Sprite", "Royal", "Root Beer", "Pepsi"],
    sizes: [
      { name: "Regular (12oz)", mealExtra: 0, soloPrice: 30 },
      { name: "Medium (16oz)", mealExtra: 20, soloPrice: 40 },
      { name: "Large (22oz)", mealExtra: 30, soloPrice: 45 },
    ],
  },
  nonCarbonated: {
    label: "Non-Carbonated",
    choices: ["Iced Tea", "Pineapple Juice", "Lemonade"],
    sizes: [
      { name: "Regular (12oz)", mealExtra: 0, soloPrice: 25 },
      { name: "Medium (16oz)", mealExtra: 20, soloPrice: 35 },
    ],
  },
};