/**
 * PRODUCTS DATA — shared by frontend (browser) and backend (Node.js)
 * Edit this file to update your menu everywhere at once.
 */

const PRODUCTS = [
  {
    id: "butter-croissant",
    name: "Butter Croissant",
    category: "croissants",
    price: 4.50,
    desc: "Flaky, golden, laminated with real French butter. Baked fresh every morning.",
    emoji: "🥐"
  },
  {
    id: "almond-croissant",
    name: "Almond Croissant",
    category: "croissants",
    price: 5.50,
    desc: "Twice-baked and filled with rich almond frangipane, finished with sliced almonds.",
    emoji: "🥐"
  },
  {
    id: "ham-cheese-croissant",
    name: "Ham & Cheese Croissant",
    category: "croissants",
    price: 6.50,
    desc: "Savory croissant stuffed with honey ham and gruyère, pressed until golden.",
    emoji: "🥐"
  },
  {
    id: "lemon-tart",
    name: "Lemon Tart",
    category: "cakes",
    price: 7.00,
    desc: "Bright citrus curd in a buttery shortcrust shell, topped with meringue rosettes.",
    emoji: "🍋"
  },
  {
    id: "strawberry-gateau",
    name: "Strawberry Gâteau",
    category: "cakes",
    price: 8.50,
    desc: "Light vanilla sponge layered with fresh strawberries and Chantilly cream.",
    emoji: "🍓"
  },
  {
    id: "chocolate-torte",
    name: "Chocolate Torte",
    category: "cakes",
    price: 8.00,
    desc: "Dense, fudgy flourless torte with dark chocolate glaze and sea salt.",
    emoji: "🍫"
  },
  {
    id: "butter-cookie",
    name: "Classic Butter Cookie",
    category: "cookies",
    price: 2.50,
    desc: "Melt-in-your-mouth shortbread rounds, lightly dusted with powdered sugar.",
    emoji: "🍪"
  },
  {
    id: "choc-chip-cookie",
    name: "Chocolate Chip Cookie",
    category: "cookies",
    price: 3.00,
    desc: "Gooey in the center, crisp at the edges, loaded with dark chocolate chunks.",
    emoji: "🍪"
  },
  {
    id: "lavender-shortbread",
    name: "Lavender Shortbread",
    category: "cookies",
    price: 3.00,
    desc: "Delicate shortbread infused with fresh lavender and honey.",
    emoji: "🍪"
  },
  {
    id: "seasonal-special",
    name: "Seasonal Special",
    category: "seasonal",
    price: 6.00,
    desc: "Ask us what's special today — we rotate this with the freshest seasonal ingredients.",
    emoji: "⭐"
  }
];

// Works in both Node.js (require) and browser (script tag)
if (typeof module !== 'undefined') module.exports = PRODUCTS;
