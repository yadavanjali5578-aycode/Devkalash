# DevKalash — Indian Pooja Samagri & Sacred Lifestyle D2C Store

A full-stack, production-ready Indian Pooja Samagri & Sacred Lifestyle e-commerce application built with React, TypeScript, Tailwind CSS, Express, and SQLite (`node:sqlite`).

## Key Features

- **Editorial Luxury Storefront**: Warm temple-inspired aesthetic (`#5B1A1A` Deep Maroon, `#C89B3C` Antique Gold, `#D96B27` Warm Saffron, `#FDF8F0` Cream) with `Cinzel`, `Playfair Display`, and `Plus Jakarta Sans` typography and bespoke photorealistic studio photography.
- **328 Authentic Products Across 11 Categories**:
  1. Daily Pooja & Tilak Samagri (34 items)
  2. Diya, Batti, Tel & Ghee (32 items)
  3. Agarbatti, Dhoop, Kapoor & Fragrance (30 items)
  4. Havan & Yagya Samagri (61 items)
  5. Pooja Bartan / Utensils (30 items)
  6. Kapde, Vastra, Aasan & Mandir Setup (26 items)
  7. Mala, Rudraksha, Jap & Sacred Items (30 items)
  8. Dry Leaves, Herbs, Prasad & Vrat Samagri (20 items)
  9. Festival, Vrat & Sanskar Specific Items (15 items)
  10. Complete Ready-to-Use Pooja Kits (27 items)
  11. Religious Books & Chanting Devices (23 items)
- **Smart Search & Multi-Faceted Filtering**: Live mega-search dropdown, category filter, price slider (`₹0 – ₹15,000`), material checkboxes, rating filter, stock filter, multi-sort, and Load More pagination.
- **Interactive Product Detail Pages**: Hover-zoom gallery, variant/size pricing, pincode delivery estimator, tabbed descriptions/specifications/Pooja Vidhi guide, verified devotee reviews with review submission, and Frequently Bought Together pairings.
- **Cart, Wishlist & Coupons**: Slide-out cart drawer + `/cart` page, free shipping progress bar above `₹499`, persistent SQLite sync for authenticated users + `localStorage` fallback for guests, and working coupons.
- **Checkout, Account & Order Tracking**: 3-step checkout (Address → Delivery → UPI / Razorpay Test Mode or COD), printable receipt at `/order-confirmation/:orderNumber`, saved addresses CRUD, and 5-stage order status tracker (`Confirmed → Packed → Shipped → Out for Delivery → Delivered`).
- **Protected Admin Console (`/admin`)**: Revenue & order metrics, low-stock alerts, live product CRUD, order status management, customer directory, and coupon creation/toggling.

## Setup & Running Locally

```bash
# 1. Install dependencies (root, server, client)
npm run install:all

# 2. (Optional) Re-seed database cleanly — server auto-seeds on first boot
npm run seed

# 3. Start both API (port 5000) and Vite frontend (port 5173)
npm run dev
```

Or build and run in single-server production mode:

```bash
npm run build
npm start
```

Open `http://localhost:5173` (dev) or `http://localhost:5000` (production).

## Demo Credentials

- **Admin Account**:
  - Email: `admin@devkalash.in`
  - Password: `Admin@DevKalash2026`
- **Customer Account**:
  - Email: `ananya.sharma@example.com`
  - Password: `Devotee@2026`

## Active Coupon Codes

- `SHUBH10` — 10% off all orders (up to ₹1,000 discount)
- `FESTIVE200` — Flat ₹200 off orders above ₹1,499
- `DEVKALASH500` — Flat ₹500 off orders above ₹4,999
