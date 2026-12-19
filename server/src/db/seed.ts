import bcrypt from 'bcryptjs';
import { db, initSchema } from './schema.js';
import { CATEGORIES, PRODUCTS, COUPONS } from './seedData.js';

export function seedDatabase(force = false): void {
  initSchema();

  const existingCount = (db.prepare('SELECT COUNT(*) as count FROM products').get() as { count: number }).count;
  if (existingCount >= PRODUCTS.length && !force) {
    return;
  }

  // 1. Idempotent Users (Admin + Demo Customers)
  const adminHash = bcrypt.hashSync('Admin@DevKalash2026', 10);
  const customerHash = bcrypt.hashSync('Devotee@2026', 10);

  const insertUser = db.prepare(
    'INSERT OR IGNORE INTO users (name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)'
  );
  insertUser.run('Acharya Raghavendra', 'admin@devkalash.in', adminHash, '+91 98201 10808', 'admin');
  insertUser.run('Ananya Sharma', 'ananya.sharma@example.com', customerHash, '+91 98765 43210', 'customer');
  insertUser.run('Vikramaditya Joshi', 'vikram.joshi@example.com', customerHash, '+91 98112 55443', 'customer');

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

  // 2. Idempotent Categories Upsert + Prune Legacy Categories
  const upsertCategory = db.prepare(
    `INSERT INTO categories (slug, name, tagline, description, image_url, price_range, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(slug) DO UPDATE SET
       name = excluded.name,
       tagline = excluded.tagline,
       description = excluded.description,
       image_url = excluded.image_url,
       price_range = excluded.price_range,
       sort_order = excluded.sort_order`
  );

  const categoryMap = new Map<string, number>();
  const validCatSlugs = new Set<string>();
  for (const cat of CATEGORIES) {
    upsertCategory.run(
      cat.slug,
      cat.name,
      cat.tagline,
      cat.description,
      cat.image_url,
      cat.price_range,
      cat.sort_order
    );
    const row = db.prepare('SELECT id FROM categories WHERE slug = ?').get(cat.slug) as { id: number };
    categoryMap.set(cat.slug, row.id);
    validCatSlugs.add(cat.slug);
  }

  // 3. Idempotent 328 Products Upsert
  const upsertProduct = db.prepare(
    `INSERT INTO products (
      slug, title, category_id, short_description, description, material,
      dimensions, weight, origin, usage_tip, whats_inside_json,
      mrp, price, stock, rating, review_count, tags_json, variants_json, images_json,
      is_featured, is_bestseller, is_new_arrival
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      category_id = excluded.category_id,
      short_description = excluded.short_description,
      description = excluded.description,
      material = excluded.material,
      dimensions = excluded.dimensions,
      weight = excluded.weight,
      origin = excluded.origin,
      usage_tip = excluded.usage_tip,
      whats_inside_json = excluded.whats_inside_json,
      mrp = excluded.mrp,
      price = excluded.price,
      stock = excluded.stock,
      tags_json = excluded.tags_json,
      variants_json = excluded.variants_json,
      images_json = excluded.images_json,
      is_featured = excluded.is_featured,
      is_bestseller = excluded.is_bestseller,
      is_new_arrival = excluded.is_new_arrival`
  );

  const validProductSlugs = new Set<string>();
  const seededProducts: Array<{ id: number; slug: string; title: string; price: number; image: string }> = [];

  for (const p of PRODUCTS) {
    const categoryId = categoryMap.get(p.categorySlug);
    if (!categoryId) continue;
    validProductSlugs.add(p.slug);

    upsertProduct.run(
      p.slug,
      p.title,
      categoryId,
      p.short_description,
      p.description,
      p.material,
      p.dimensions,
      p.weight,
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

    const row = db.prepare('SELECT id FROM products WHERE slug = ?').get(p.slug) as { id: number };
    seededProducts.push({
      id: row.id,
      slug: p.slug,
      title: p.title,
      price: p.price,
      image: p.images[0],
    });
  }

  // Remove any legacy pre-328 slugs or stale categories if upgrading from older seed
  const allDbProducts = db.prepare('SELECT id, slug FROM products').all() as Array<{ id: number; slug: string }>;
  const deleteProductStmt = db.prepare('DELETE FROM products WHERE id = ?');
  for (const row of allDbProducts) {
    if (!validProductSlugs.has(row.slug)) {
      deleteProductStmt.run(row.id);
    }
  }

  const allDbCategories = db.prepare('SELECT id, slug FROM categories').all() as Array<{ id: number; slug: string }>;
  const deleteCatStmt = db.prepare('DELETE FROM categories WHERE id = ?');
  for (const catRow of allDbCategories) {
    if (!validCatSlugs.has(catRow.slug)) {
      deleteCatStmt.run(catRow.id);
    }
  }

  // 4. Seed Reviews Idempotently (only if product has 0 reviews)
  const sampleReviews = [
    {
      author: 'Meenakshi Iyer',
      rating: 5,
      title: 'Temple-grade purity right out of the box',
      comment: 'The craftsmanship and packaging exceeded expectations. Everything arrived safely wrapped in butter paper with zero plastic clutter.',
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
      comment: 'Ordered for my parents housewarming. The packaging and printed Vidhi notes made the morning pooja effortless.',
    },
  ];

  const checkReviewStmt = db.prepare('SELECT COUNT(*) as cnt FROM reviews WHERE product_id = ?');
  const insertReview = db.prepare(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase)
     VALUES (?, ?, ?, ?, ?, ?, 1)`
  );

  for (let i = 0; i < seededProducts.length; i++) {
    const prod = seededProducts[i];
    const revCount = (checkReviewStmt.get(prod.id) as { cnt: number }).cnt;
    if (revCount === 0) {
      const r1 = sampleReviews[i % sampleReviews.length];
      const r2 = sampleReviews[(i + 1) % sampleReviews.length];
      insertReview.run(prod.id, customer.id, r1.author, r1.rating, r1.title, r1.comment);
      insertReview.run(prod.id, customer2.id, r2.author, r2.rating, r2.title, r2.comment);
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

    const pThali = seededProducts.find((p) => p.slug.includes('brass-pooja-thali-set')) || seededProducts[0];
    const pKapoor = seededProducts.find((p) => p.slug.includes('bhimseni-kapoor')) || seededProducts[1];
    const pDiwali = seededProducts.find((p) => p.slug.includes('diwali-mahalakshmi-pooja-kit')) || seededProducts[2];
    const pGriha = seededProducts.find((p) => p.slug.includes('griha-pravesh-pooja-kit')) || seededProducts[3];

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
    insertOrderItem.run(Number(ord1.lastInsertRowid), pThali.id, pThali.title, pThali.image, '12-Inch 9-Piece', pThali.price, 1, pThali.price);
    insertOrderItem.run(Number(ord1.lastInsertRowid), pKapoor.id, pKapoor.title, pKapoor.image, '150g Jar', pKapoor.price, 1, pKapoor.price);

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
      'Dispatched from Varanasi Heritage Hub via BlueDart Sacred Logistics',
      '2026-12-15 14:40:00'
    );
    insertOrderItem.run(Number(ord2.lastInsertRowid), pDiwali.id, pDiwali.title, pDiwali.image, 'Single Family Trunk', pDiwali.price, 1, pDiwali.price);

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
    insertOrderItem.run(Number(ord3.lastInsertRowid), pGriha.id, pGriha.title, pGriha.image, '42-Item Grand Trunk', pGriha.price, 1, pGriha.price);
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
