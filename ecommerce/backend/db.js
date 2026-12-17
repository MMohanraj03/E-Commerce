const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const svgImg = (bg1, bg2, icon, label) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="44%" dominant-baseline="middle" text-anchor="middle" font-size="84">${icon}</text><text x="50%" y="74%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="bold">${String(label).replace(/&/g, '&amp;')}</text></svg>`
  )}`;

if (process.env.DATABASE_URL) {
  module.exports = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });
} else {
  const state = {
    categories: [
      { id: 1, name: 'Electronics' },
      { id: 2, name: 'Gaming' },
      { id: 3, name: 'Fashion' },
      { id: 4, name: 'Home & Kitchen' },
      { id: 5, name: 'Sports' },
      { id: 6, name: 'Accessories' },
    ],
    products: [
      { id: 1, category_id: 1, category: 'Electronics', brand: 'Samsung', name: 'Samsung Galaxy Smartphone', description: '6.5" AMOLED 120Hz display, 50MP triple camera, 5000mAh battery.', price_paise: 2499900, discount_pct: 17, mrp_paise: 2999900, stock: 25, status: 'published', image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 2, category_id: 1, category: 'Electronics', brand: 'Sony', name: 'Wireless Bluetooth Headphones', description: '40-hour battery life, active noise cancellation, plush earcups.', price_paise: 149900, discount_pct: 25, mrp_paise: 199900, stock: 40, status: 'published', image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 3, category_id: 1, category: 'Electronics', brand: 'Noise', name: 'Smartwatch', description: 'AMOLED display, heart rate & SpO2 tracking, 14-day battery.', price_paise: 249900, discount_pct: 29, mrp_paise: 349900, stock: 35, status: 'published', image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 4, category_id: 1, category: 'Electronics', brand: 'JBL', name: 'Bluetooth Speaker', description: 'Portable waterproof speaker with deep bass and 12-hour playtime.', price_paise: 99900, discount_pct: 23, mrp_paise: 129900, stock: 50, status: 'published', image_url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 5, category_id: 1, category: 'Electronics', brand: 'Anker', name: 'Power Bank', description: '20,000mAh 22.5W fast charging dual-output portable charger.', price_paise: 89900, discount_pct: 25, mrp_paise: 119900, stock: 60, status: 'published', image_url: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 6, category_id: 2, category: 'Gaming', brand: 'HyperX', name: 'RGB Gaming Keyboard', description: 'Tactile mechanical switches with customizable RGB backlighting.', price_paise: 189900, discount_pct: 24, mrp_paise: 249900, stock: 28, status: 'published', image_url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 7, category_id: 2, category: 'Gaming', brand: 'Logitech', name: 'Gaming Mouse', description: '16,000 DPI optical sensor with programmable side buttons.', price_paise: 79900, discount_pct: 20, mrp_paise: 99900, stock: 45, status: 'published', image_url: 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 8, category_id: 2, category: 'Gaming', brand: 'Razer', name: 'Gaming Headset', description: '7.1 surround sound with noise-isolating mic for esports.', price_paise: 149900, discount_pct: 25, mrp_paise: 199900, stock: 30, status: 'published', image_url: 'https://images.unsplash.com/photo-1599669454699-248893623440?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 9, category_id: 2, category: 'Gaming', brand: 'Xbox', name: 'Wireless Game Controller', description: 'Ergonomic wireless controller with textured grips and Bluetooth.', price_paise: 199900, discount_pct: 20, mrp_paise: 249900, stock: 22, status: 'published', image_url: 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 10, category_id: 3, category: 'Fashion', brand: 'Allen Solly', name: "Men's Casual Shirt", description: '100% breathable cotton slim-fit casual button-down shirt.', price_paise: 79900, discount_pct: 20, mrp_paise: 99900, stock: 55, status: 'published', image_url: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 11, category_id: 3, category: 'Fashion', brand: "Levi's", name: 'Premium Jeans', description: 'Stretch-denim tapered fit jeans for all-day comfort.', price_paise: 129900, discount_pct: 24, mrp_paise: 169900, stock: 40, status: 'published', image_url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 12, category_id: 3, category: 'Fashion', brand: 'Nike', name: 'Running Sneakers', description: 'Lightweight breathable mesh upper with responsive cushioned sole.', price_paise: 199900, discount_pct: 20, mrp_paise: 249900, stock: 60, status: 'published', image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 13, category_id: 3, category: 'Fashion', brand: 'Woodland', name: "Men's Wallet", description: 'Genuine leather bifold wallet with RFID protection.', price_paise: 49900, discount_pct: 29, mrp_paise: 69900, stock: 75, status: 'published', image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 14, category_id: 4, category: 'Home & Kitchen', brand: 'Leaf & Kettle', name: 'Electric Kettle', description: '1.5L stainless steel rapid-boil electric kettle with auto shut-off.', price_paise: 129900, discount_pct: 24, mrp_paise: 169900, stock: 30, status: 'published', image_url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 15, category_id: 4, category: 'Home & Kitchen', brand: 'Milton', name: 'Stainless Steel Water Bottle', description: 'Double-wall insulated 1L flask keeps drinks hot or cold 24h.', price_paise: 39900, discount_pct: 20, mrp_paise: 49900, stock: 90, status: 'published', image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 16, category_id: 4, category: 'Home & Kitchen', brand: 'Prestige', name: 'Non-stick Cookware Set', description: '3-piece granite-finish non-stick kadai, frypan, and tawa.', price_paise: 179900, discount_pct: 22, mrp_paise: 229900, stock: 20, status: 'published', image_url: 'https://images.unsplash.com/photo-1584990347449-a2d4c2c044c9?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 17, category_id: 4, category: 'Home & Kitchen', brand: 'Cello', name: 'Kitchen Storage Set', description: 'Set of 6 airtight BPA-free pantry containers.', price_paise: 69900, discount_pct: 22, mrp_paise: 89900, stock: 45, status: 'published', image_url: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 18, category_id: 5, category: 'Sports', brand: 'SG', name: 'Cricket Bat', description: 'Full-size Kashmir willow cricket bat with comfortable grip.', price_paise: 149900, discount_pct: 25, mrp_paise: 199900, stock: 18, status: 'published', image_url: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 19, category_id: 5, category: 'Sports', brand: 'Nivia', name: 'Football', description: 'FIFA-grade hand-stitched size 5 match football.', price_paise: 79900, discount_pct: 20, mrp_paise: 99900, stock: 40, status: 'published', image_url: 'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 20, category_id: 5, category: 'Sports', brand: 'Puma', name: 'Sports Shoes', description: 'High-traction turf & gym training shoes.', price_paise: 189900, discount_pct: 24, mrp_paise: 249900, stock: 32, status: 'published', image_url: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 21, category_id: 6, category: 'Accessories', brand: 'Fossil', name: 'Premium Wrist Watch', description: 'Classic stainless steel chronograph analog watch.', price_paise: 249900, discount_pct: 29, mrp_paise: 349900, stock: 24, status: 'published', image_url: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 22, category_id: 6, category: 'Accessories', brand: 'Ray-Ban', name: 'Sunglasses', description: 'UV400 polarized aviator sunglasses with metal frame.', price_paise: 69900, discount_pct: 30, mrp_paise: 99900, stock: 50, status: 'published', image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 23, category_id: 6, category: 'Accessories', brand: 'American Tourister', name: 'Laptop Backpack', description: 'Water-resistant 15.6" laptop backpack with USB port.', price_paise: 99900, discount_pct: 23, mrp_paise: 129900, stock: 38, status: 'published', image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
      { id: 24, category_id: 6, category: 'Accessories', brand: 'Belkin', name: 'USB-C Charging Cable', description: 'Braided 100W USB-C to USB-C fast charging cable (1.5m).', price_paise: 29900, discount_pct: 25, mrp_paise: 39900, stock: 120, status: 'published', image_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=600&q=80', created_at: new Date() },
    ],
    users: [
      {
        id: 1,
        name: 'Main Admin',
        email: 'ogprimegod@gmail.com',
        password_hash: bcrypt.hashSync('12345678', 10),
        role: 'admin',
        admin_grade: 'main',
        verified: true,
        suspended: false,
        created_at: new Date(),
      },
    ],
    auth_tokens: [],
    orders: [],
    order_items: [],
    seq: { users: 2, auth_tokens: 1, categories: 6, products: 7, orders: 1, order_items: 1 },
  };

  const query = async (sql, params = []) => {
    const s = sql.replace(/\s+/g, ' ').trim();

    if (/^SELECT \* FROM categories/i.test(s) || (/FROM categories/i.test(s) && /^SELECT/i.test(s))) {
      return { rows: [...state.categories] };
    }

    if (/^INSERT INTO categories/i.test(s)) {
      const name = params[0];
      let cat = state.categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
      if (!cat) {
        cat = { id: state.seq.categories++, name };
        state.categories.push(cat);
      }
      return { rows: [cat] };
    }

    if (/FROM products/i.test(s) && /^SELECT/i.test(s)) {
      let rows = [...state.products];
      for (const p of params) {
        if (typeof p === 'string' && p.startsWith('%') && p.endsWith('%')) {
          const term = p.slice(1, -1).toLowerCase();
          rows = rows.filter(
            (r) => r.name.toLowerCase().includes(term) || r.description.toLowerCase().includes(term)
          );
        } else if (typeof p === 'string' && state.categories.some((c) => c.name === p)) {
          rows = rows.filter((r) => r.category === p);
        }
      }
      if (/ORDER BY.*price_paise ASC/i.test(s)) rows.sort((a, b) => a.price_paise - b.price_paise);
      else if (/ORDER BY.*price_paise DESC/i.test(s)) rows.sort((a, b) => b.price_paise - a.price_paise);
      else rows.sort((a, b) => b.id - a.id);
      return { rows };
    }

    if (/^DELETE FROM products WHERE id=/i.test(s)) {
      const id = Number(params[0]);
      state.products = state.products.filter((p) => p.id !== id);
      return { rows: [{ id }] };
    }

    if (/^DELETE FROM categories WHERE id=/i.test(s)) {
      const id = Number(params[0]);
      state.categories = state.categories.filter((c) => c.id !== id);
      return { rows: [{ id }] };
    }

    if (/^INSERT INTO products/i.test(s)) {
      const [name, description, price_paise, stock, discount_pct, category_id, image_url] = params;
      const cat = state.categories.find((c) => c.id === Number(category_id)) || state.categories[0];
      const disc = Number(discount_pct) || 0;
      const price = Number(price_paise);
      const mrp = disc > 0 ? Math.round(price / (1 - disc / 100)) : price;
      const prod = {
        id: state.seq.products++,
        category_id: cat.id,
        category: cat.name,
        name,
        description: description || '',
        price_paise: price,
        discount_pct: disc,
        mrp_paise: mrp,
        stock: Number(stock) || 0,
        image_url: image_url || '',
        created_at: new Date(),
      };
      state.products.unshift(prod);
      return { rows: [prod] };
    }

    if (/^UPDATE products SET/i.test(s)) {
      const id = Number(params[params.length - 1]);
      const prod = state.products.find((p) => p.id === id);
      if (!prod) return { rows: [] };
      const [price_paise, discount_pct, stock] = params;
      if (price_paise !== undefined) prod.price_paise = Number(price_paise);
      if (discount_pct !== undefined) prod.discount_pct = Number(discount_pct);
      if (stock !== undefined) prod.stock = Number(stock);
      prod.mrp_paise =
        prod.discount_pct > 0 ? Math.round(prod.price_paise / (1 - prod.discount_pct / 100)) : prod.price_paise;
      return { rows: [prod] };
    }

    if (/^SELECT .* FROM users WHERE email=/i.test(s)) {
      const user = state.users.find((u) => u.email === params[0]);
      return { rows: user ? [user] : [] };
    }

    if (/^SELECT .* FROM users WHERE id=/i.test(s)) {
      const user = state.users.find((u) => u.id === params[0]);
      return { rows: user ? [user] : [] };
    }

    if (/^SELECT .* FROM users/i.test(s)) {
      return {
        rows: state.users.map(({ id, name, email, role, admin_grade, verified, suspended, created_at }) => ({
          id,
          name,
          email,
          role,
          admin_grade: email === 'ogprimegod@gmail.com' ? 'main' : admin_grade || null,
          verified,
          suspended,
          created_at,
        })),
      };
    }

    if (/^UPDATE users SET/i.test(s)) {
      const [role, admin_grade, suspended, id] = params;
      const user = state.users.find((u) => u.id === Number(id));
      if (!user) return { rows: [] };
      if (user.email === 'ogprimegod@gmail.com') {
        user.role = 'admin';
        user.admin_grade = 'main';
        user.suspended = false;
      } else {
        if (role) user.role = role;
        user.admin_grade = role === 'admin' ? admin_grade || 'fresher' : null;
        if (typeof suspended === 'boolean') user.suspended = suspended;
      }
      return {
        rows: [
          {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            admin_grade: user.admin_grade,
            suspended: user.suspended,
          },
        ],
      };
    }

    if (/^INSERT INTO users/i.test(s)) {
      const [name, email, password_hash, role] = params;
      const isMain = email === 'ogprimegod@gmail.com';
      const user = {
        id: state.seq.users++,
        name,
        email,
        password_hash,
        role: isMain ? 'admin' : role || 'customer',
        admin_grade: isMain ? 'main' : role === 'admin' ? 'fresher' : null,
        verified: true,
        suspended: false,
        created_at: new Date(),
      };
      state.users.push(user);
      return { rows: [user] };
    }

    if (/^SELECT .* FROM orders WHERE user_id=/i.test(s)) {
      const orders = state.orders.filter((o) => o.user_id === params[0]);
      return { rows: orders };
    }

    return { rows: [] };
  };

  module.exports = {
    query,
    connect: async () => ({ query, release: () => {} }),
  };
}
