import { Router, Request, Response } from 'express';
import { db } from '../db/schema.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();

export interface DbProductRow {
  id: number;
  slug: string;
  sku: string;
  title: string;
  category_id: number;
  category_code: string;
  category_name: string;
  category_slug: string;
  short_description: string;
  description: string;
  material: string;
  dimensions: string;
  weight: string;
  unit: string;
  origin: string;
  usage_tip: string;
  whats_inside_json: string;
  mrp: number;
  price: number;
  stock: number;
  rating: number;
  review_count: number;
  tags_json: string;
  variants_json: string;
  images_json: string;
  is_featured: number;
  is_bestseller: number;
  is_new_arrival: number;
  created_at: string;
}

export function serializeProduct(row: DbProductRow) {
  const discountPercent = row.mrp > row.price ? Math.round(((row.mrp - row.price) / row.mrp) * 100) : 0;
  const images = JSON.parse(row.images_json || '[]') as string[];
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku || `DK-${String(row.id).padStart(3, '0')}`,
    title: row.title,
    name: row.title,
    categoryId: row.category_id,
    categoryCode: row.category_code || '',
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    shortDescription: row.short_description,
    description: row.description,
    material: row.material,
    dimensions: row.dimensions,
    weight: row.weight,
    unit: row.unit || row.weight || '1 Piece',
    origin: row.origin,
    usageTip: row.usage_tip,
    whatsInside: JSON.parse(row.whats_inside_json || '[]') as string[],
    mrp: row.mrp,
    price: row.price,
    priceInr: row.price,
    discountPercent,
    discountPct: discountPercent,
    stock: row.stock,
    inStock: row.stock > 0,
    rating: Number(row.rating.toFixed(1)),
    reviewCount: row.review_count,
    tags: JSON.parse(row.tags_json || '[]') as string[],
    variants: JSON.parse(row.variants_json || '[]') as Array<{ label: string; price: number; mrp: number; image?: string }>,
    images,
    image: images[0] || '/images/devkalash/sacred-placeholder.jpg',
    isFeatured: Boolean(row.is_featured),
    isBestseller: Boolean(row.is_bestseller),
    isNewArrival: Boolean(row.is_new_arrival),
    createdAt: row.created_at,
  };
}

function normalizeProductName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function dedupeByProduct<T extends { id: number; slug: string; title: string }>(items: T[]): T[] {
  const seenIds = new Set<number>();
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    const slug = item.slug.trim().toLowerCase();
    const norm = normalizeProductName(item.title);
    if (seenIds.has(item.id) || seenSlugs.has(slug) || seenNames.has(norm)) continue;
    seenIds.add(item.id);
    seenSlugs.add(slug);
    seenNames.add(norm);
    result.push(item);
  }
  return result;
}

router.get('/categories', (_req: Request, res: Response) => {
  const rows = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) as product_count
       FROM categories c ORDER BY c.sort_order ASC`
    )
    .all();
  res.json({ categories: rows });
});

router.get('/products', (req: Request, res: Response) => {
  const {
    q = '',
    category = '',
    material = '',
    minPrice,
    maxPrice,
    minRating,
    inStock,
    featured,
    bestseller,
    newArrival,
    tag = '',
    sort = 'featured',
    limit,
    page,
  } = req.query as Record<string, string | undefined>;

  const where: string[] = [];
  const params: Array<string | number> = [];

  if (q && q.trim()) {
    const term = `%${q.trim().toLowerCase()}%`;
    where.push(
      `(LOWER(p.title) LIKE ? OR LOWER(p.sku) LIKE ? OR LOWER(p.short_description) LIKE ? OR LOWER(p.material) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(p.tags_json) LIKE ?)`
    );
    params.push(term, term, term, term, term, term);
  }

  if (category && category !== 'all') {
    where.push('(c.slug = ? OR c.code = ?)');
    params.push(category, category);
  }

  if (material && material !== 'all') {
    const mats = material.split(',').map((m) => m.trim().toLowerCase()).filter(Boolean);
    if (mats.length > 0) {
      const matClauses = mats.map(() => 'LOWER(p.material) LIKE ?').join(' OR ');
      where.push(`(${matClauses})`);
      for (const m of mats) params.push(`%${m}%`);
    }
  }

  if (minPrice !== undefined && minPrice !== '') {
    where.push('p.price >= ?');
    params.push(Number(minPrice));
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    where.push('p.price <= ?');
    params.push(Number(maxPrice));
  }

  if (minRating !== undefined && minRating !== '') {
    where.push('p.rating >= ?');
    params.push(Number(minRating));
  }

  if (inStock === 'true' || inStock === '1') {
    where.push('p.stock > 0');
  }

  if (featured === 'true' || featured === '1') {
    where.push('p.is_featured = 1');
  }

  if (bestseller === 'true' || bestseller === '1') {
    where.push('p.is_bestseller = 1');
  }

  if (newArrival === 'true' || newArrival === '1') {
    where.push('p.is_new_arrival = 1');
  }

  if (tag && tag.trim()) {
    where.push('LOWER(p.tags_json) LIKE ?');
    params.push(`%${tag.trim().toLowerCase()}%`);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

  let orderBy = 'ORDER BY p.is_featured DESC, p.is_bestseller DESC, p.id ASC';
  if (sort === 'price_asc') orderBy = 'ORDER BY p.price ASC, p.id ASC';
  else if (sort === 'price_desc') orderBy = 'ORDER BY p.price DESC, p.id ASC';
  else if (sort === 'rating') orderBy = 'ORDER BY p.rating DESC, p.review_count DESC, p.id ASC';
  else if (sort === 'newest') orderBy = 'ORDER BY p.is_new_arrival DESC, p.id DESC';

  const totalRow = db
    .prepare(
      `SELECT COUNT(*) as cnt
       FROM products p
       JOIN categories c ON c.id = p.category_id
       ${whereClause}`
    )
    .get(...params) as { cnt: number };
  const total = totalRow.cnt;

  const pageNum = Math.max(1, Number(page || 1));
  const limitNum = limit && Number(limit) > 0 ? Math.min(Number(limit), 1000) : 0;
  const offsetNum = limitNum > 0 ? (pageNum - 1) * limitNum : 0;
  const limitClause = limitNum > 0 ? `LIMIT ${limitNum} OFFSET ${offsetNum}` : '';

  const sql = `
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM products p
    JOIN categories c ON c.id = p.category_id
    ${whereClause}
    ${orderBy}
    ${limitClause}
  `;

  const rows = dedupeByProduct(db.prepare(sql).all(...params) as unknown as DbProductRow[]);
  const totalPages = limitNum > 0 ? Math.max(1, Math.ceil(total / limitNum)) : 1;

  res.json({
    products: rows.map(serializeProduct),
    total,
    page: pageNum,
    limit: limitNum || total,
    totalPages,
    hasMore: limitNum > 0 ? offsetNum + rows.length < total : false,
  });
});

router.get('/products/search-suggestions', (req: Request, res: Response) => {
  const q = String(req.query.q || '').trim().toLowerCase();
  if (!q) {
    res.json({ suggestions: [] });
    return;
  }
  const term = `%${q}%`;
  const rows = db
    .prepare(
      `SELECT p.id, p.slug, p.title, p.price, p.mrp, p.images_json, c.name as category_name
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE LOWER(p.title) LIKE ? OR LOWER(c.name) LIKE ? OR LOWER(p.tags_json) LIKE ?
       ORDER BY p.is_bestseller DESC, p.rating DESC
       LIMIT 7`
    )
    .all(term, term, term) as Array<{
    id: number;
    slug: string;
    title: string;
    price: number;
    mrp: number;
    images_json: string;
    category_name: string;
  }>;

  res.json({
    suggestions: dedupeByProduct(rows).map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      price: r.price,
      mrp: r.mrp,
      image: (JSON.parse(r.images_json || '[]') as string[])[0] || '',
      categoryName: r.category_name,
    })),
  });
});

router.get('/products/:slug', (req: Request, res: Response) => {
  const slug = String(req.params.slug || '');
  const row = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.slug = ? OR p.id = ?`
    )
    .get(slug, Number(slug) || -1) as DbProductRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const reviews = db
    .prepare('SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC, id DESC')
    .all(row.id);

  // Related products from same category + complimentary daily/brass pairing
  const relatedRows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id != ? AND p.category_id = ?
       ORDER BY p.is_bestseller DESC, p.rating DESC
       LIMIT 4`
    )
    .all(row.id, row.category_id) as unknown as DbProductRow[];

  const bundleRows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM products p
       JOIN categories c ON c.id = p.category_id
       WHERE p.id != ? AND p.category_id != ? AND p.price <= 600 AND p.stock > 0
       ORDER BY p.is_bestseller DESC, p.rating DESC
       LIMIT 3`
    )
    .all(row.id, row.category_id) as unknown as DbProductRow[];

  res.json({
    product: serializeProduct(row),
    reviews,
    related: relatedRows.map(serializeProduct),
    frequentlyBoughtTogether: bundleRows.map(serializeProduct),
  });
});

router.post('/products/:id/reviews', requireAuth, (req: AuthRequest, res: Response) => {
  const productId = Number(req.params.id);
  const { rating, title, comment } = req.body as { rating?: number; title?: string; comment?: string };

  if (!rating || rating < 1 || rating > 5 || !title?.trim() || !comment?.trim()) {
    res.status(400).json({ error: 'Rating (1-5), review headline, and comment are required.' });
    return;
  }

  const prod = db.prepare('SELECT id FROM products WHERE id = ?').get(productId);
  if (!prod) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, verified_purchase)
       VALUES (?, ?, ?, ?, ?, ?, 1)`
    )
    .run(productId, req.user!.id, req.user!.name, Math.round(rating), title.trim(), comment.trim());

  const stats = db
    .prepare('SELECT AVG(rating) as avg_rating, COUNT(*) as cnt FROM reviews WHERE product_id = ?')
    .get(productId) as { avg_rating: number; cnt: number };

  db.prepare('UPDATE products SET rating = ?, review_count = ? WHERE id = ?').run(
    Number((stats.avg_rating || 5).toFixed(1)),
    stats.cnt,
    productId
  );

  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(Number(result.lastInsertRowid));
  res.status(201).json({ review, rating: Number((stats.avg_rating || 5).toFixed(1)), reviewCount: stats.cnt });
});

router.post('/coupons/validate', (req: Request, res: Response) => {
  const { code, subtotal } = req.body as { code?: string; subtotal?: number };
  if (!code?.trim()) {
    res.status(400).json({ error: 'Please enter a coupon code.' });
    return;
  }

  const coupon = db
    .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
    .get(code.trim()) as
    | {
        id: number;
        code: string;
        description: string;
        discount_type: 'percent' | 'flat';
        discount_value: number;
        min_order_amount: number;
        max_discount: number;
      }
    | undefined;

  if (!coupon) {
    res.status(404).json({ error: 'Invalid or expired coupon code.' });
    return;
  }

  const amount = Number(subtotal || 0);
  if (amount < coupon.min_order_amount) {
    res.status(400).json({
      error: `Coupon ${coupon.code} requires a minimum order of ₹${coupon.min_order_amount.toLocaleString('en-IN')}.`,
    });
    return;
  }

  let discount = 0;
  if (coupon.discount_type === 'percent') {
    discount = Math.round((amount * coupon.discount_value) / 100);
    if (coupon.max_discount > 0) {
      discount = Math.min(discount, coupon.max_discount);
    }
  } else {
    discount = Math.min(coupon.discount_value, amount);
  }

  res.json({
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountAmount: discount,
    },
  });
});

router.post('/newsletter', (req: Request, res: Response) => {
  const { email } = req.body as { email?: string };
  if (!email?.trim() || !email.includes('@')) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  db.prepare('INSERT OR IGNORE INTO newsletter_subscribers (email) VALUES (?)').run(email.trim().toLowerCase());
  res.json({ ok: true, message: 'Thank you for joining the DevKalash Sacred Circle.' });
});

export default router;
