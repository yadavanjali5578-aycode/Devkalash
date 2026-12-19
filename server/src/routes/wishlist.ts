import { Router, Response } from 'express';
import { db } from '../db/schema.js';
import { AuthRequest, requireAuth } from '../middleware/auth.js';
import { DbProductRow, serializeProduct } from './products.js';

const router = Router();

function getUserWishlist(userId: number) {
  const rows = db
    .prepare(
      `SELECT p.*, c.name as category_name, c.slug as category_slug
       FROM wishlist_items w
       JOIN products p ON p.id = w.product_id
       JOIN categories c ON c.id = p.category_id
       WHERE w.user_id = ?
       ORDER BY w.id DESC`
    )
    .all(userId) as unknown as DbProductRow[];

  return rows.map(serializeProduct);
}

router.get('/', requireAuth, (req: AuthRequest, res: Response) => {
  res.json({ items: getUserWishlist(req.user!.id) });
});

router.post('/toggle', requireAuth, (req: AuthRequest, res: Response) => {
  const { productId } = req.body as { productId?: number };
  if (!productId) {
    res.status(400).json({ error: 'Product ID required.' });
    return;
  }

  const existing = db
    .prepare('SELECT id FROM wishlist_items WHERE user_id = ? AND product_id = ?')
    .get(req.user!.id, productId) as { id: number } | undefined;

  let added = false;
  if (existing) {
    db.prepare('DELETE FROM wishlist_items WHERE id = ?').run(existing.id);
  } else {
    db.prepare('INSERT OR IGNORE INTO wishlist_items (user_id, product_id) VALUES (?, ?)').run(req.user!.id, productId);
    added = true;
  }

  res.json({ added, items: getUserWishlist(req.user!.id) });
});

export default router;
