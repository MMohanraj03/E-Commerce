const { Pool } = require('pg');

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
      { id: 2, name: 'Fashion' },
      { id: 3, name: 'Home & Kitchen' },
      { id: 4, name: 'Tea & Beverages' },
      { id: 5, name: 'Teaware' },
    ],
    products: [
      {
        id: 1,
        category_id: 1,
        category: 'Electronics',
        brand: 'Sony Audio',
        name: 'Wireless Noise-Cancelling Headphones',
        description: '40-hour battery life, active noise cancellation, and plush memory foam earcups.',
        price_paise: 499900,
        discount_pct: 28,
        mrp_paise: 699900,
        stock: 35,
        status: 'published',
        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
        created_at: new Date(),
      },
      {
        id: 2,
        category_id: 1,
        category: 'Electronics',
        brand: 'Noise Fit',
        name: 'Smart Fitness Watch Pro',
        description: 'AMOLED display, heart rate & SpO2 tracking, 14-day battery, 5ATM waterproof.',
        price_paise: 349900,
        discount_pct: 30,
        mrp_paise: 499900,
        stock: 42,
        image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
        created_at: new Date(),
      },
      {
        id: 3,
        category_id: 2,
        category: 'Fashion',
        brand: 'Nike Air',
        name: 'Classic Running Sneakers',
        description: 'Lightweight breathable mesh upper with responsive cushioned sole.',
        price_paise: 249900,
        discount_pct: 20,
        mrp_paise: 312400,
        stock: 60,
        image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
        created_at: new Date(),
      },
      {
        id: 4,
        category_id: 3,
        category: 'Home & Kitchen',
        brand: 'Tetsubin Craft',
        name: 'Cast-Iron Kettle (1.2L)',
        description: 'Tetsubin-style cast-iron kettle with removable stainless steel infuser.',
        price_paise: 349900,
        discount_pct: 15,
        mrp_paise: 411600,
        stock: 15,
        image_url: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80',
        created_at: new Date(),
      },
      {
        id: 5,
        category_id: 4,
        category: 'Tea & Beverages',
        brand: 'Leaf & Kettle',
        name: 'Nilgiri Sencha Green Tea',
        description: 'Grassy, bright single-estate leaves grown above 2000m in the Nilgiri hills.',
        price_paise: 49900,
        discount_pct: 10,
        mrp_paise: 55400,
        stock: 50,
        image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=600&q=80',
        created_at: new Date(),
      },
      {
        id: 6,
        category_id: 5,
        category: 'Teaware',
        brand: 'Kyusu Studio',
        name: 'Ceramic Kyusu Teapot',
        description: 'Hand-thrown stoneware side-handle teapot, 350ml capacity.',
        price_paise: 189900,
        discount_pct: 12,
        mrp_paise: 215800,
        stock: 20,
        image_url: 'https://images.unsplash.com/photo-1563822249366-3efb23b8e0c9?auto=format&fit=crop&w=600&q=80',
        created_at: new Date(),
      },
    ],
    users: [],
    auth_tokens: [],
    orders: [],
    order_items: [],
    seq: { users: 1, auth_tokens: 1, categories: 6, products: 7, orders: 1, order_items: 1 },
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
