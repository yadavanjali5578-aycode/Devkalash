import { Router, Response } from 'express';
import { db } from '../db/schema.js';
import { AuthRequest, optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

// Addresses CRUD
router.get('/addresses', requireAuth, (req: AuthRequest, res: Response) => {
  const rows = db
    .prepare('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC')
    .all(req.user!.id);
  res.json({ addresses: rows });
});

router.post('/addresses', requireAuth, (req: AuthRequest, res: Response) => {
  const { full_name, phone, line1, line2 = '', city, state, pincode, label = 'Home', is_default = false } = req.body as {
    full_name?: string;
    phone?: string;
    line1?: string;
    line2?: string;
    city?: string;
    state?: string;
    pincode?: string;
    label?: string;
    is_default?: boolean;
  };

  if (!full_name?.trim() || !phone?.trim() || !line1?.trim() || !city?.trim() || !state?.trim() || !pincode?.trim()) {
    res.status(400).json({ error: 'All address fields including pincode are required.' });
    return;
  }

  if (is_default) {
    db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user!.id);
  }

  const resInsert = db
    .prepare(
      `INSERT INTO addresses (user_id, full_name, phone, line1, line2, city, state, pincode, label, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      req.user!.id,
      full_name.trim(),
      phone.trim(),
      line1.trim(),
      line2.trim(),
      city.trim(),
      state.trim(),
      pincode.trim(),
      label.trim(),
      is_default ? 1 : 0
    );

  const address = db.prepare('SELECT * FROM addresses WHERE id = ?').get(Number(resInsert.lastInsertRowid));
  res.status(201).json({ address });
});

router.delete('/addresses/:id', requireAuth, (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(Number(req.params.id), req.user!.id);
  res.json({ ok: true });
});

// Orders
router.get('/orders', requireAuth, (req: AuthRequest, res: Response) => {
  const orders = db
    .prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC')
    .all(req.user!.id) as Array<Record<string, unknown>>;

  const enriched = orders.map((o) => {
    const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(Number(o.id));
    return {
      ...o,
      shipping_address: JSON.parse(String(o.shipping_address_json || '{}')),
      items,
    };
  });

  res.json({ orders: enriched });
});

router.get('/orders/:orderNumber', requireAuth, (req: AuthRequest, res: Response) => {
  const orderNumberParam = String(req.params.orderNumber || '');
  const order = db
    .prepare('SELECT * FROM orders WHERE order_number = ? AND (user_id = ? OR ? = \'admin\')')
    .get(orderNumberParam, req.user!.id, req.user!.role) as Record<string, unknown> | undefined;

  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(Number(order.id));
  res.json({
    order: {
      ...order,
      shipping_address: JSON.parse(String(order.shipping_address_json || '{}')),
      items,
    },
  });
});

router.post('/orders', optionalAuth, (req: AuthRequest, res: Response) => {
  const {
    items,
    shippingAddress,
    deliveryOption = 'Standard',
    paymentMethod = 'UPI / Razorpay',
    couponCode = '',
  } = req.body as {
    items?: Array<{ productId: number; variantLabel?: string; quantity: number }>;
    shippingAddress?: {
      full_name: string;
      phone: string;
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
    };
    deliveryOption?: string;
    paymentMethod?: string;
    couponCode?: string;
  };

  if (!req.user) {
    res.status(401).json({ error: 'Please sign in or create an account to complete your order.' });
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Your cart is empty.' });
    return;
  }

  if (
    !shippingAddress?.full_name?.trim() ||
    !shippingAddress?.phone?.trim() ||
    !shippingAddress?.line1?.trim() ||
    !shippingAddress?.city?.trim() ||
    !shippingAddress?.state?.trim() ||
    !shippingAddress?.pincode?.trim()
  ) {
    res.status(400).json({ error: 'Complete shipping address details are required.' });
    return;
  }

  let subtotal = 0;
  const resolvedItems: Array<{
    productId: number;
    title: string;
    image: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }> = [];

  for (const item of items) {
    const product = db
      .prepare('SELECT id, title, price, stock, variants_json, images_json FROM products WHERE id = ?')
      .get(item.productId) as
      | { id: number; title: string; price: number; stock: number; variants_json: string; images_json: string }
      | undefined;

    if (!product) {
      res.status(404).json({ error: `Product #${item.productId} no longer exists.` });
      return;
    }

    if (product.stock < item.quantity) {
      res.status(400).json({ error: `Insufficient stock for "${product.title}" (Available: ${product.stock}).` });
      return;
    }

    const variants = JSON.parse(product.variants_json || '[]') as Array<{ label: string; price: number }>;
    const matchedVariant = variants.find((v) => v.label === item.variantLabel);
    const unitPrice = matchedVariant ? matchedVariant.price : product.price;
    const images = JSON.parse(product.images_json || '[]') as string[];
    const lineTotal = unitPrice * item.quantity;
    subtotal += lineTotal;

    resolvedItems.push({
      productId: product.id,
      title: product.title,
      image: images[0] || '',
      variantLabel: item.variantLabel || variants[0]?.label || 'Standard',
      unitPrice,
      quantity: item.quantity,
      lineTotal,
    });
  }

  let discountAmount = 0;
  let appliedCode = '';
  if (couponCode.trim()) {
    const coupon = db
      .prepare('SELECT * FROM coupons WHERE UPPER(code) = UPPER(?) AND is_active = 1')
      .get(couponCode.trim()) as
      | {
          code: string;
          discount_type: 'percent' | 'flat';
          discount_value: number;
          min_order_amount: number;
          max_discount: number;
        }
      | undefined;

    if (coupon && subtotal >= coupon.min_order_amount) {
      appliedCode = coupon.code;
      if (coupon.discount_type === 'percent') {
        discountAmount = Math.round((subtotal * coupon.discount_value) / 100);
        if (coupon.max_discount > 0) discountAmount = Math.min(discountAmount, coupon.max_discount);
      } else {
        discountAmount = Math.min(coupon.discount_value, subtotal);
      }
    }
  }

  const expressFee = deliveryOption === 'Express Sacred Dispatch' ? 99 : 0;
  const standardShipping = subtotal >= 499 ? 0 : 49;
  const shippingFee = expressFee > 0 ? expressFee : standardShipping;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee);

  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM orders').get() as { cnt: number };
  const orderNumber = `DK-2026-${1042 + countRow.cnt}`;
  const paymentStatus = paymentMethod === 'Cash on Delivery' ? 'Pending COD' : 'Paid';

  const orderInsert = db
    .prepare(
      `INSERT INTO orders (
        order_number, user_id, status, subtotal, discount_amount, shipping_fee,
        total_amount, coupon_code, payment_method, payment_status, delivery_option,
        shipping_address_json, tracking_note
      ) VALUES (?, ?, 'Confirmed', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      orderNumber,
      req.user.id,
      subtotal,
      discountAmount,
      shippingFee,
      totalAmount,
      appliedCode,
      paymentMethod,
      paymentStatus,
      deliveryOption,
      JSON.stringify(shippingAddress),
      'Order confirmed and queued for sacred packing at DevKalash Hub'
    );

  const orderId = Number(orderInsert.lastInsertRowid);
  const insertItemStmt = db.prepare(
    `INSERT INTO order_items (order_id, product_id, product_title, product_image, variant_label, unit_price, quantity, line_total)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const decrementStockStmt = db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?');

  for (const line of resolvedItems) {
    insertItemStmt.run(
      orderId,
      line.productId,
      line.title,
      line.image,
      line.variantLabel,
      line.unitPrice,
      line.quantity,
      line.lineTotal
    );
    decrementStockStmt.run(line.quantity, line.productId);
  }

  db.prepare('DELETE FROM cart_items WHERE user_id = ?').run(req.user.id);

  const createdOrder = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId) as Record<string, unknown>;
  const createdItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

  res.status(201).json({
    order: {
      ...createdOrder,
      shipping_address: JSON.parse(String(createdOrder.shipping_address_json || '{}')),
      items: createdItems,
    },
  });
});

export default router;
