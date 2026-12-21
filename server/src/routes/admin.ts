import { Router, Response } from 'express';
import { db } from '../db/schema.js';
import { AuthRequest, requireAdmin } from '../middleware/auth.js';
import { DbProductRow, serializeProduct } from './products.js';

const router = Router();
router.use(requireAdmin);

router.get('/stats', (_req: AuthRequest, res: Response) => {
  const revenueRow = db
    .prepare("SELECT COALESCE(SUM(total_amount), 0) as revenue, COUNT(*) as order_count FROM orders WHERE status != 'Cancelled'")
    .get() as { revenue: number; order_count: number };

  const productRow = db.prepare('SELECT COUNT(*) as total_products FROM products').get() as { total_products: number };
  const lowStockRows = db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.stock, p.price, c.name as category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.stock <= 15
       ORDER BY p.stock ASC`
    )
    .all();
  const customerRow = db.prepare("SELECT COUNT(*) as total_customers FROM users WHERE role = 'customer'").get() as {
    total_customers: number;
  };

  res.json({
    stats: {
      totalRevenue: revenueRow.revenue,
      totalOrders: revenueRow.order_count,
      totalProducts: productRow.total_products,
      totalCustomers: customerRow.total_customers,
      lowStockCount: lowStockRows.length,
    },
    lowStockProducts: lowStockRows,
  });
});

router.get('/products', (_req: AuthRequest, res: Response) => {
  const rows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p JOIN categories c ON c.id = p.category_id
       ORDER BY p.id ASC`
    )
    .all() as unknown as DbProductRow[];
  res.json({ products: rows.map(serializeProduct) });
});

router.post('/products', (req: AuthRequest, res: Response) => {
  const {
    title,
    categoryId,
    shortDescription,
    description,
    material = 'Brass',
    dimensions = 'Standard',
    weight = '250 g',
    origin = 'Varanasi, India',
    usageTip = 'Handle cleanly and keep in a dry mandir shelf.',
    whatsInside = [],
    mrp,
    price,
    stock = 20,
    tags = [],
    images = ['/images/devkalash/festival-pooja-kit.jpg'],
    isFeatured = false,
    isBestseller = false,
    isNewArrival = true,
  } = req.body as {
    title?: string;
    categoryId?: number;
    shortDescription?: string;
    description?: string;
    material?: string;
    dimensions?: string;
    weight?: string;
    origin?: string;
    usageTip?: string;
    whatsInside?: string[];
    mrp?: number;
    price?: number;
    stock?: number;
    tags?: string[];
    images?: string[];
    isFeatured?: boolean;
    isBestseller?: boolean;
    isNewArrival?: boolean;
  };

  if (!title?.trim() || !categoryId || !price || !mrp) {
    res.status(400).json({ error: 'Title, category, MRP, and selling price are required.' });
    return;
  }

  const baseSlug = title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const resInsert = db
    .prepare(
      `INSERT INTO products (
        slug, title, category_id, short_description, description, material,
        dimensions, weight, origin, usage_tip, whats_inside_json,
        mrp, price, stock, rating, review_count, tags_json, variants_json, images_json,
        is_featured, is_bestseller, is_new_arrival
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 4.9, 0, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      slug,
      title.trim(),
      Number(categoryId),
      (shortDescription || title).trim(),
      (description || shortDescription || title).trim(),
      material,
      dimensions,
      weight,
      origin,
      usageTip,
      JSON.stringify(whatsInside),
      Number(mrp),
      Number(price),
      Number(stock),
      JSON.stringify(tags),
      JSON.stringify([{ label: 'Standard', price: Number(price), mrp: Number(mrp) }]),
      JSON.stringify(images.length > 0 ? images : ['/images/devkalash/sacred-placeholder.jpg']),
      isFeatured ? 1 : 0,
      isBestseller ? 1 : 0,
      isNewArrival ? 1 : 0
    );

  const created = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
    )
    .get(Number(resInsert.lastInsertRowid)) as unknown as DbProductRow;

  res.status(201).json({ product: serializeProduct(created) });
});

router.put('/products/:id', (req: AuthRequest, res: Response) => {
  const productId = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as Record<string, unknown> | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const { title, categoryId, price, mrp, stock, material, shortDescription, description, unit, isFeatured, isBestseller } = req.body as {
    title?: string;
    categoryId?: number;
    price?: number;
    mrp?: number;
    stock?: number;
    material?: string;
    shortDescription?: string;
    description?: string;
    unit?: string;
    isFeatured?: boolean;
    isBestseller?: boolean;
  };

  db.prepare(
    `UPDATE products SET
      title = COALESCE(?, title),
      category_id = COALESCE(?, category_id),
      price = COALESCE(?, price),
      mrp = COALESCE(?, mrp),
      stock = COALESCE(?, stock),
      material = COALESCE(?, material),
      short_description = COALESCE(?, short_description),
      description = COALESCE(?, description),
      unit = COALESCE(?, unit),
      is_featured = COALESCE(?, is_featured),
      is_bestseller = COALESCE(?, is_bestseller)
    WHERE id = ?`
  ).run(
    title ?? null,
    categoryId ?? null,
    price ?? null,
    mrp ?? null,
    stock ?? null,
    material ?? null,
    shortDescription ?? null,
    description ?? null,
    unit ?? null,
    isFeatured !== undefined ? (isFeatured ? 1 : 0) : null,
    isBestseller !== undefined ? (isBestseller ? 1 : 0) : null,
    productId
  );

  const updated = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p JOIN categories c ON c.id = p.category_id WHERE p.id = ?`
    )
    .get(productId) as unknown as DbProductRow;

  res.json({ product: serializeProduct(updated) });
});

router.delete('/products/:id', (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id));
  res.json({ ok: true });
});

router.get('/orders', (req: AuthRequest, res: Response) => {
  const status = String(req.query.status || '');
  const where = status && status !== 'all' ? 'WHERE o.status = ?' : '';
  const params = status && status !== 'all' ? [status] : [];

  const orders = db
    .prepare(
      `SELECT o.*, u.name as customer_name, u.email as customer_email, u.phone as customer_phone
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ${where}
       ORDER BY o.created_at DESC, o.id DESC`
    )
    .all(...params) as Array<Record<string, unknown>>;

  const enriched = orders.map((o) => ({
    ...o,
    shipping_address: JSON.parse(String(o.shipping_address_json || '{}')),
    items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(Number(o.id)),
  }));

  res.json({ orders: enriched });
});

router.put('/orders/:id/status', (req: AuthRequest, res: Response) => {
  const orderId = Number(req.params.id);
  const { status, trackingNote } = req.body as { status?: string; trackingNote?: string };
  const valid = ['Pending', 'Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'];
  if (!status || !valid.includes(status)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }

  db.prepare(
    `UPDATE orders SET status = ?, tracking_note = COALESCE(?, tracking_note), updated_at = datetime('now') WHERE id = ?`
  ).run(status, trackingNote || null, orderId);

  const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
  res.json({ order: updated });
});

router.get('/customers', (_req: AuthRequest, res: Response) => {
  const customers = db
    .prepare(
      `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
              COUNT(o.id) as order_count,
              COALESCE(SUM(o.total_amount), 0) as total_spent
       FROM users u
       LEFT JOIN orders o ON o.user_id = u.id AND o.status != 'Cancelled'
       WHERE u.role = 'customer'
       GROUP BY u.id
       ORDER BY u.created_at DESC`
    )
    .all();
  res.json({ customers });
});

router.get('/coupons', (_req: AuthRequest, res: Response) => {
  const coupons = db.prepare('SELECT * FROM coupons ORDER BY id DESC').all();
  res.json({ coupons });
});

router.post('/coupons', (req: AuthRequest, res: Response) => {
  const { code, description, discount_type, discount_value, min_order_amount = 0, max_discount = 0 } = req.body as {
    code?: string;
    description?: string;
    discount_type?: 'percent' | 'flat';
    discount_value?: number;
    min_order_amount?: number;
    max_discount?: number;
  };

  if (!code?.trim() || !description?.trim() || !discount_type || !discount_value) {
    res.status(400).json({ error: 'Coupon code, description, type, and discount value are required.' });
    return;
  }

  try {
    const resInsert = db
      .prepare(
        `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount, is_active)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      )
      .run(
        code.trim().toUpperCase(),
        description.trim(),
        discount_type,
        Number(discount_value),
        Number(min_order_amount),
        Number(max_discount)
      );
    const coupon = db.prepare('SELECT * FROM coupons WHERE id = ?').get(Number(resInsert.lastInsertRowid));
    res.status(201).json({ coupon });
  } catch {
    res.status(409).json({ error: 'Coupon code already exists.' });
  }
});

router.put('/coupons/:id/toggle', (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('UPDATE coupons SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?').run(id);
  const coupon = db.prepare('SELECT * FROM coupons WHERE id = ?').get(id);
  res.json({ coupon });
});

export default router;
