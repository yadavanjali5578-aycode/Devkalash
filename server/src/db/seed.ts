import '../config/env.js';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { db, initSchema } from './schema.js';
import { CATEGORIES, PRODUCTS, COUPONS } from './seedData.js';
import { OWNER_ADMIN_NAME, getAdminEmail } from '../middleware/auth.js';

export function syncOwnerAdminAccount(): void {
  const adminEmail = getAdminEmail();

  // Remove orphaned non-owner admin accounts and demote any other rows cleanly
  db.prepare("DELETE FROM users WHERE role = 'admin' AND LOWER(email) != ? AND id NOT IN (SELECT user_id FROM orders)").run(adminEmail);
  db.prepare("UPDATE users SET role = 'customer' WHERE role = 'admin' AND LOWER(email) != ?").run(adminEmail);

  const adminPassword = (process.env.ADMIN_PASSWORD || '').trim();
  if (!adminPassword) {
    return;
  }

  const existing = db
    .prepare('SELECT id, password_hash, role, name FROM users WHERE LOWER(email) = ?')
    .get(adminEmail) as { id: number; password_hash: string; role: string; name: string } | undefined;

  if (!existing) {
    const hash = bcrypt.hashSync(adminPassword, 12);
    db.prepare('INSERT INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)')
      .run(OWNER_ADMIN_NAME, adminEmail, hash, '', 'admin');
    return;
  }

  const passwordMatches = bcrypt.compareSync(adminPassword, existing.password_hash);
  if (!passwordMatches || existing.role !== 'admin' || existing.name !== OWNER_ADMIN_NAME) {
    const nextHash = passwordMatches ? existing.password_hash : bcrypt.hashSync(adminPassword, 12);
    db.prepare("UPDATE users SET name = ?, email = ?, password_hash = ?, role = 'admin' WHERE id = ?")
      .run(OWNER_ADMIN_NAME, adminEmail, nextHash, existing.id);
  }
}

export function seedDatabase(force = false): void {
  initSchema();
  syncOwnerAdminAccount();

  const existingCount = (db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number }).count;
  const existingCatCount = (db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number }).count;
  const validSkuCount = (db.prepare("SELECT COUNT(*) as count FROM products WHERE sku LIKE 'DK-%'").get() as { count: number }).count;

  const isAlreadyMigrated = existingCount === PRODUCTS.length && existingCatCount === CATEGORIES.length && validSkuCount === PRODUCTS.length;
  if (isAlreadyMigrated && !force) {
    return;
  }

  // 1. Seed initial sample customer profiles for realistic starter order history (no hardcoded passwords)
  const randomSeedHash = bcrypt.hashSync(crypto.randomBytes(24).toString('hex'), 10);

  const insertUser = db.prepare(
    'INSERT OR IGNORE INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)'
  );
  insertUser.run('Ananya Sharma', 'ananya.sharma@example.com', randomSeedHash, '+91 98765 43210', 'customer');
  insertUser.run('Vikramaditya Joshi', 'vikram.joshi@example.com', randomSeedHash, '+91 98112 55443', 'customer');

  const customer = db.prepare('SELECT id FROM users WHERE email = ?').get('ananya.sharma@example.com') as { id: number };
  const customer2 = db.prepare('SELECT id FROM users WHERE email = ?').get('vikram.joshi@example.com') as { id: number };

  // Seed Addresses only if customer has none
  const existingAddr = db.prepare('SELECT COUNT(*) as cnt FROM addresses WHERE user_id = ?').get(customer.id) as { cnt: number };
  if (existingAddr.cnt === 0) {
    const insertAddress = db.prepare(
      `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, label, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    insertAddress.run(
      customer.id,
      'Ananya Sharma',
      '+91 98765 43210',
      '402 Shanti Niketan Residency, Lane 4',
      'Near Tulsi Mandir, Koregaon Park',
      'Pune',
      'Maharashtra',
      '411001',
      'Home',
      1
    );
    insertAddress.run(
      customer.id,
      'Ananya Sharma (Parents)',
      '+91 98290 11223',
      '18 Sawai Jai Singh Highway',
      'Bani Park',
      'Jaipur',
      'Rajasthan',
      '302016',
      'Family Home',
      0
    );
  }

  // Purge legacy 328-product / old category rows cleanly before inserting 700-product catalog
  db.exec('DELETE FROM cart_items; DELETE FROM wishlist_items; DELETE FROM products; DELETE FROM categories;');

  // 2. Seed 33 Categories
  const insertCategory = db.prepare(
    `INSERT INTO categories (code, slug, name, tagline, description, image_url, price_range, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const categoryMap = new Map<string, number>();
  for (const cat of CATEGORIES) {
    const res = insertCategory.run(
      cat.code,
      cat.slug,
      cat.name,
      cat.tagline,
      cat.description,
      cat.image_url,
      cat.price_range,
      cat.sort_order
    );
    categoryMap.set(cat.slug, Number(res.lastInsertRowid));
  }

  // 3. Seed ALL 700 Products with exact IDs 1..700
  const insertProduct = db.prepare(
    `INSERT INTO products (
      id, slug, sku, title, category_id, category_code, short_description, description, material,
      dimensions, weight, unit, origin, usage_tip, whats_inside_json,
      mrp, price, stock, rating, review_count, tags_json, variants_json, images_json,
      is_featured, is_bestseller, is_new_arrival
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  const seededProducts: Array<{ id: number; slug: string; title: string; price: number; image: string }> = [];

  for (const p of PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;

    insertProduct.run(
      p.id,
      p.slug,
      p.sku,
      p.title,
      categoryId,
      p.categoryCode,
      p.short_description,
      p.description,
      p.material,
      p.dimensions,
      p.weight,
      p.unit,
      p.origin,
      p.usage_tip,
      JSON.stringify(p.whats_inside),
      p.mrp,
      p.price,
      p.stock,
      p.rating,
      p.review_count,
      JSON.stringify(p.tags),
      JSON.stringify(p.variants),
      JSON.stringify(p.images),
      p.is_featured ? 1 : 0,
      p.is_bestseller ? 1 : 0,
      p.is_new_arrival ? 1 : 0
    );

    seededProducts.push({
      id: p.id,
      slug: p.slug,
      title: p.title,
      price: p.price,
      image: p.images[0],
    });
  }

  // 4. Seed Reviews Idempotently (sample reviews across flagship items)
  const sampleReviews = [
    {
      author: 'Meenakshi Iyer',
      rating: 5,
      title: 'Temple-grade purity right out of the box',
      comment: 'The craftsmanship and packaging exceeded expectations. Everything arrived safely wrapped with zero clutter.',
    },
    {
      author: 'Rajeshwari Kulkarni',
      rating: 5,
      title: 'Authentic traditional finish and weight',
      comment: 'You can immediately feel the genuine quality. Our family priest appreciated the purity of every item included.',
    },
    {
      author: 'Siddharth Malhotra',
      rating: 4,
      title: 'Thoughtfully curated & gift-worthy',
      comment: 'Ordered for our family ceremony. Clean packaging and authentic temple quality.',
    },
  ];

  const checkReviewStmt = db.prepare('SELECT COUNT(*) as cnt FROM reviews WHERE product_id = ?');
  const insertReview = db.prepare(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase)
     VALUES (?, ?, ?, ?, ?, ?, 1)`
  );

  for (let i = 0; i < Math.min(seededProducts.length, 60); i++) {
    const prod = seededProducts[i];
    const revCount = (checkReviewStmt.get(prod.id) as { cnt: number }).cnt;
    if (revCount === 0) {
      const r1 = sampleReviews[i % sampleReviews.length];
      insertReview.run(prod.id, customer.id, r1.author, r1.rating, r1.title, r1.comment);
    }
  }

  // 5. Idempotent Coupons
  const insertCoupon = db.prepare(
    `INSERT OR IGNORE INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount, is_active, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const c of COUPONS) {
    insertCoupon.run(c.code, c.description, c.discount_type, c.discount_value, c.min_order_amount, c.max_discount, c.is_active, c.expires_at);
  }

  // 6. Idempotent Sample Orders
  const existingOrdersCount = (db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number }).cnt;
  if (existingOrdersCount === 0) {
    const insertOrder = db.prepare(
      `INSERT OR IGNORE INTO orders (
        order_number, user_id, status, subtotal, discount_amount, shipping_fee,
        total_amount, coupon_code, payment_method, payment_status, delivery_option,
        shipping_address_json, tracking_note, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertOrderItem = db.prepare(
      `INSERT INTO order_items (order_id, product_id, product_title, product_image, variant_label, unit_price, quantity, line_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const addr1 = JSON.stringify({
      full_name: 'Ananya Sharma',
      phone: '+91 98765 43210',
      line1: '402 Shanti Niketan Residency, Lane 4',
      line2: 'Near Tulsi Mandir, Koregaon Park',
      city: 'Pune',
      state: 'Maharashtra',
      pincode: '411001',
    });

    const addr2 = JSON.stringify({
      full_name: 'Vikramaditya Joshi',
      phone: '+91 98112 55443',
      line1: '24 Golf Links Marg',
      line2: 'Sector 11',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110003',
    });

    const pThali = seededProducts.find((p) => p.slug === 'brass-pooja-thali') || seededProducts[0];
    const pKapoor = seededProducts.find((p) => p.slug === 'bhimseni-kapoor') || seededProducts[1];
    const pDiwali = seededProducts.find((p) => p.slug === 'diwali-lakshmi-pooja-kit') || seededProducts[2];
    const pGriha = seededProducts.find((p) => p.slug === 'griha-pravesh-pooja-kit') || seededProducts[3];

    const sub1 = pThali.price + pKapoor.price;
    const ord1 = insertOrder.run(
      'DK-2026-1018',
      customer.id,
      'Delivered',
      sub1,
      200,
      0,
      sub1 - 200,
      'FESTIVE200',
      'UPI / Razorpay',
      'Paid',
      'Express Sacred Dispatch',
      addr1,
      'Delivered cleanly to recipient in Koregaon Park, Pune',
      '2026-12-08 10:15:00'
    );
    insertOrderItem.run(Number(ord1.lastInsertRowid), pThali.id, pThali.title, pThali.image, '1 Piece', pThali.price, 1, pThali.price);
    insertOrderItem.run(Number(ord1.lastInsertRowid), pKapoor.id, pKapoor.title, pKapoor.image, '100 g Pack', pKapoor.price, 1, pKapoor.price);

    const ord2 = insertOrder.run(
      'DK-2026-1035',
      customer.id,
      'Shipped',
      pDiwali.price,
      150,
      0,
      pDiwali.price - 150,
      'SHUBH10',
      'UPI / Razorpay',
      'Paid',
      'Standard',
      addr1,
      'Dispatched from Varanasi Heritage Hub via DevKalash Sacred Logistics',
      '2026-12-15 14:40:00'
    );
    insertOrderItem.run(Number(ord2.lastInsertRowid), pDiwali.id, pDiwali.title, pDiwali.image, '1 Complete Kit', pDiwali.price, 1, pDiwali.price);

    const ord3 = insertOrder.run(
      'DK-2026-1041',
      customer2.id,
      'Packed',
      pGriha.price,
      200,
      0,
      pGriha.price - 200,
      'FESTIVE200',
      'Cash on Delivery',
      'Pending COD',
      'Express Sacred Dispatch',
      addr2,
      'Sanitized, quality-checked and sealed in protective trunk',
      '2026-12-17 09:20:00'
    );
    insertOrderItem.run(Number(ord3.lastInsertRowid), pGriha.id, pGriha.title, pGriha.image, '1 Complete Kit', pGriha.price, 1, pGriha.price);
  }
}

const isDirectRun = process.argv[1] && process.argv[1].includes('seed');
if (isDirectRun) {
  seedDatabase(true);
  const totalProducts = (db.prepare('SELECT COUNT(*) as cnt FROM products').get() as { cnt: number }).cnt;
  const totalCategories = (db.prepare('SELECT COUNT(*) as cnt FROM categories').get() as { cnt: number }).cnt;
  console.log(
    `DevKalash database seeded cleanly: ${totalCategories} categories, ${totalProducts} products.`
  );
}
