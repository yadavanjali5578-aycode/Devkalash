# DevKalash — Indian Pooja Samagri & Sacred Lifestyle D2C Store

A full-stack, production-ready Indian Pooja Samagri & Sacred Lifestyle e-commerce application built with React, TypeScript, Tailwind CSS, Express, and SQLite (`node:sqlite`).

## Key Features

- **Editorial Luxury Storefront**: Warm temple-inspired aesthetic (`#5B1A1A` Deep Maroon, `#C89B3C` Antique Gold, `#D96B27` Warm Saffron, `#FDF8F0` Cream) with `Cinzel`, `Playfair Display`, and `Plus Jakarta Sans` typography and bespoke photorealistic studio photography.
- **700 Authentic Products Across 33 Categories**:
  Complete DevKalash master catalog (`data/devkalash-700.json`) spanning Daily Pooja & Tilak (`01`), Diya & Fragrance (`02`), Pooja Bartan (`03`), Home Mandirs (`04`), Natural Offerings (`05`), Prasad (`06`), Sacred Materials (`07`), Hindu Deity Idols (`08`), Deity Shringar (`09`), Shiv Ji & Rudrabhishek (`10`, `20`), Malas & Jaap (`11`, `25`), Havan Samagri (`12`), Festival & Vrat Kits (`13`, `24`), Hindu Granths & Audio (`14`, `27`), Yantras (`15`), Storage & Care (`16`–`19`), Krishna & Mata Shringar (`21`–`23`), Mandir Construction & Textiles (`26`, `28`–`30`), Regional Pooja (`31`), Silver Temple Offerings (`32`), and Vivah & Griha Pravesh Kits (`33`).
- **Smart Search & Multi-Faceted Filtering**: Live mega-search dropdown, 33-category filter, price slider (`₹0 – ₹20,000`), material checkboxes, rating filter, stock filter, multi-sort, and Load More pagination.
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

## Authentication & Environment Variables

- **Customer Accounts**: Public sign-up (`/api/auth/register` & `/api/auth/signup`) strictly registers `customer` accounts with bcrypt-hashed passwords.
- **Owner Admin Account (`Anjali Yadav`)**: Configured strictly through server environment variables (never hardcoded):
  - `ADMIN_EMAIL` (defaults to `yadavanjali5578@gmail.com`)
  - `ADMIN_PASSWORD` (required secret set in Render / server `.env`)
  - `JWT_SECRET` (required secret for signing JWT / HTTP-only session cookies)

## Active Coupon Codes

- `SHUBH10` — 10% off all orders (up to ₹1,000 discount)
- `FESTIVE200` — Flat ₹200 off orders above ₹1,499
- `DEVKALASH500` — Flat ₹500 off orders above ₹4,999
