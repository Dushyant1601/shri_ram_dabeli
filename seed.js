const bcrypt = require('bcryptjs');

const SHOP = {
  name: 'Shree Ram Dabeli Center',
  code: 'SRDC',  // Phase 3: used in order QR
  tagline: "Gwalior's favourite Kutchi Dabeli, made the old-cart way.",
  phone: '+919893381790',
  whatsapp: '919893381790',
  lat: 26.196923,
  lng: 78.1488968,
  address: 'Madhavganj Chauraha, Kampoo Rd, Roxy Pul, Topi Bazar, Chitnis Ki Goth, Lashkar, Gwalior, Madhya Pradesh 474001',
  hours: 'Mon – Sun · 12:00 PM – 10:15 PM',
  rating: 4.3,
  reviewCount: 1292
};

const MENU = [
  { id: 'dabeli-classic', name: 'Classic Kutchi Dabeli', desc: 'Spiced mashed potato, tangy-sweet tamarind & garlic chutney, peanuts, pomegranate, sev, toasted pav.', price: 30, category: 'Dabeli', icon: 'dabeli', available: true },
  { id: 'dabeli-cheese', name: 'Cheese Dabeli', desc: 'Classic dabeli loaded with grated cheese for extra richness.', price: 45, category: 'Dabeli', icon: 'dabeli', available: true },
  { id: 'dabeli-schezwan', name: 'Schezwan Dabeli', desc: 'Classic dabeli with a spicy schezwan chutney twist.', price: 40, category: 'Dabeli', icon: 'dabeli', available: true },
  { id: 'dabeli-dry-fruit', name: 'Dry Fruit Dabeli', desc: 'Topped with a generous mix of chopped dry fruits.', price: 50, category: 'Dabeli', icon: 'dabeli', available: true },
  { id: 'shrikhand-plain', name: 'Plain Shrikhand', desc: 'Hung curd sweetened and flavoured with cardamom & saffron.', price: 60, category: 'Shrikhand', icon: 'shrikhand', available: true },
  { id: 'shrikhand-mango', name: 'Mango Shrikhand', desc: 'Shrikhand blended with seasonal mango pulp (Amrakhand).', price: 70, category: 'Shrikhand', icon: 'shrikhand', available: true },
  { id: 'chaas', name: 'Masala Chaas', desc: 'Spiced buttermilk, served chilled.', price: 20, category: 'Beverages', icon: 'drink', available: true },
  { id: 'lassi', name: 'Sweet Lassi', desc: 'Thick, creamy lassi topped with malai.', price: 40, category: 'Beverages', icon: 'drink', available: true }
];

function seedUsers() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  return [
    { id: 'u1', username, passwordHash: bcrypt.hashSync(password, 10), role: 'admin', name: 'Shop Admin' }
  ];
}

module.exports = { SHOP, MENU, seedUsers };
