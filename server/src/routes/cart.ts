import { Router, Response } from 'express';
import { db } from '../db/schema.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';

const router = Router();

function getUserCart(userId: number) {
  const rows = db
    .prepare(
      `SELECT ci.id, ci.product_id, ci.variant_label, ci.quantity,
              p.slug, p.title, p.price, p.mrp, p.stock, p.images_json, p.variants_json,
              c.name as category_name
       FROM cart_items ci
       JOIN products p ON p.id = ci.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE ci.user_id = ?
       ORDER BY ci.id DESC`
    )
    .all(userId) as Array<{
    id: number;
    product_id: number;
    variant_label: string;
    quantity: number;
    slug: string;
    title: string;
    price: number;
    mrp: number;
    stock: number;
    images_json: string;
    variants_json: string;
    category_name: string;
  }>;

  return rows.map((r) => {
    const variants = JSON.parse(r.variants_json || '[]') as Array<{ label: string; price: number; mrp: number }>;
    const matchedVariant = variants.find((v) => v.label === r.variant_label);
    const unitPrice = matchedVariant ? matchedVariant.price : r.price;
    const unitMrp = matchedVariant ? matchedVariant.mrp : r.mrp;
    const images = JSON.parse(r.images_json || '[]') as string[];

    return {
      id: r.id,
      productId: r.product_id,
      slug: r.slug,
      title: r.title,
      categoryName: r.category_name,
      variantLabel: r.variant_label || (variants[0]?.label ?? 'Standard'),
      unitPrice,
      unitMrp,
      quantity: r.quantity,
      stock: r.stock,
      image: images[0] || '',
    };
  });
}

router.get('/', requireAuth, (req: AuthRequest, res: Response) => {
  res.json({ items: getUserCart(req.user!.id) });
});

router.post('/items', requireAuth, (req: AuthRequest, res: Response) => {
  const { productId, variantLabel = '', quantity = 1 } = req.body as {
    productId?: number;
    variantLabel?: string;
    quantity?: number;
  };

  if (!productId || quantity < 1) {
    res.status(400).json({ error: 'Valid product and quantity are required.' });
    return;
  }

  const product = db.prepare('SELECT id, stock, variants_json FROM products WHERE id = ?').get(productId) as
    | { id: number; stock: number; variants_json: string }
    | undefined;
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  if (product.stock < 1) {
    res.status(400).json({ error: 'This sacred item is currently out of stock.' });
    return;
  }

  const variants = JSON.parse(product.variants_json || '[]') as Array<{ label: string }>;
  const resolvedVariant = variantLabel || variants[0]?.label || 'Standard';

  const existing = db
    .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND variant_label = ?')
    .get(req.user!.id, productId, resolvedVariant) as { id: number; quantity: number } | undefined;

  if (existing) {
    const nextQty = Math.min(existing.quantity + quantity, product.stock);
    db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(nextQty, existing.id);
  } else {
    db.prepare('INSERT INTO cart_items (user_id, product_id, variant_label, quantity) VALUES (?, ?, ?, ?)').run(
      req.user!.id,
      productId,
      resolvedVariant,
      Math.min(quantity, product.stock)
    );
  }

  res.json({ items: getUserCart(req.user!.id) });
});

router.put('/items/:id', requireAuth, (req: AuthRequest, res: Response) => {
  const itemId = Number(req.params.id);
  const { quantity } = req.body as { quantity?: number };

  if (!quantity || quantity < 1) {
    db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(itemId, req.user!.id);
    res.json({ items: getUserCart(req.user!.id) });
    return;
  }

  const row = db
    .prepare(
      `SELECT ci.id, p.stock FROM cart_items ci JOIN products p ON p.id = ci.product_id WHERE ci.id = ? AND ci.user_id = ?`
    )
    .get(itemId, req.user!.id) as { id: number; stock: number } | undefined;

  if (!row) {
    res.status(404).json({ error: 'Cart item not found.' });
    return;
  }

  db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(Math.min(quantity, Math.max(1, row.stock)), itemId);
  res.json({ items: getUserCart(req.user!.id) });
});

router.delete('/items/:id', requireAuth, (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM cart_items WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user!.id);
  res.json({ items: getUserCart(req.user!.id) });
});

router.post('/sync', requireAuth, (req: AuthRequest, res: Response) => {
  const { items } = req.body as {
    items?: Array<{ productId: number; variantLabel?: string; quantity: number }>;
  };

  if (Array.isArray(items)) {
    for (const item of items) {
      if (!item.productId || item.quantity < 1) continue;
      const product = db.prepare('SELECT id, stock, variants_json FROM products WHERE id = ?').get(item.productId) as
        | { id: number; stock: number; variants_json: string }
        | undefined;
      if (!product || product.stock < 1) continue;

      const variants = JSON.parse(product.variants_json || '[]') as Array<{ label: string }>;
      const resolvedVariant = item.variantLabel || variants[0]?.label || 'Standard';

      const existing = db
        .prepare('SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND variant_label = ?')
        .get(req.user!.id, item.productId, resolvedVariant) as { id: number; quantity: number } | undefined;

      if (existing) {
        db.prepare('UPDATE cart_items SET quantity = ? WHERE id = ?').run(
          Math.min(existing.quantity + item.quantity, product.stock),
          existing.id
        );
      } else {
        db.prepare('INSERT INTO cart_items (user_id, product_id, variant_label, quantity) VALUES (?, ?, ?, ?)').run(
          req.user!.id,
          item.productId,
          resolvedVariant,
          Math.min(item.quantity, product.stock)
        );
      }
    }
  }

  res.json({ items: getUserCart(req.user!.id) });
});

router.delete('/', requireAuth, (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user!.id);
  res.json({ items: [] });
});

export default router;
