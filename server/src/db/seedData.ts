import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface Catalog700CategoryRaw {
  code: string;
  slug: string;
  name: string;
}

export interface Catalog700ProductRaw {
  id: number;
  slug: string;
  sku: string;
  categoryCode: string;
  categorySlug: string;
  categoryName: string;
  name: string;
  priceInr: number;
  mrp: number;
  discountPct: number;
  unit: string;
  material: string;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  image: string;
}

interface Catalog700File {
  brand: string;
  totalCategories: number;
  totalProducts: number;
  categories: Catalog700CategoryRaw[];
  products: Catalog700ProductRaw[];
}

const catalogCandidates = [
  path.join(__dirname, 'devkalash-700.json'),
  path.resolve(__dirname, '../../../data/devkalash-700.json'),
  path.resolve(__dirname, '../../data/devkalash-700.json'),
  path.resolve(process.cwd(), 'data/devkalash-700.json'),
  path.resolve(process.cwd(), '../data/devkalash-700.json'),
];

const catalogFile = catalogCandidates.find((p) => fs.existsSync(p));
if (!catalogFile) {
  throw new Error(`Unable to locate data/devkalash-700.json. Checked: ${catalogCandidates.join(', ')}`);
}

const CATALOG_DATA = JSON.parse(fs.readFileSync(catalogFile, 'utf8')) as Catalog700File;

export interface CategorySeed {
  code: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image_url: string;
  price_range: string;
  sort_order: number;
}

export interface ProductVariant {
  label: string;
  price: number;
  mrp: number;
  image?: string;
}

export interface ProductSeed {
  id: number;
  slug: string;
  sku: string;
  title: string;
  categoryCode: string;
  categorySlug: string;
  short_description: string;
  description: string;
  material: string;
  dimensions: string;
  weight: string;
  unit: string;
  origin: string;
  usage_tip: string;
  whats_inside: string[];
  mrp: number;
  price: number;
  stock: number;
  rating: number;
  review_count: number;
  tags: string[];
  variants: ProductVariant[];
  images: string[];
  is_featured: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
}

const CATEGORY_COPY: Record<string, { tagline: string; image: string }> = {
  '01': { tagline: 'Pure Kumkum, Chandan, Roli, Akshat & Bhasma', image: '/images/devkalash/kumkum-tilak.jpg' },
  '02': { tagline: 'Cotton Battis, Brass Diyas, Cow Ghee & Agarbatti', image: '/images/devkalash/brass-diya.jpg' },
  '03': { tagline: 'Brass, Copper & Silver Thalis, Kalash & Bells', image: '/images/devkalash/brass-thali.jpg' },
  '04': { tagline: 'Wooden & Marble Home Mandirs, Chowkis & Torans', image: '/images/devkalash/home-mandir.jpg' },
  '05': { tagline: 'Garlands, Bel Patra, Tulsi, Durva & Sacred Leaves', image: '/images/devkalash/flowers-tulsi-leaves.jpg' },
  '06': { tagline: 'Mishri, Batasha, Panchmeva, Dry Fruits & Bhog', image: '/images/devkalash/panchmeva-prasad.jpg' },
  '07': { tagline: 'Gangajal, Mauli, Janeu, Coins & Sankalp Samagri', image: '/images/devkalash/sacred-water-ittar.jpg' },
  '08': { tagline: 'Handcrafted Marble, Brass & Ashtadhatu Deity Murtis', image: '/images/devkalash/marble-idols-yantra.jpg' },
  '09': { tagline: 'Poshaks, Chunris, Mukuts, Bansuri & Shringar Sets', image: '/images/devkalash/vivah-kit.jpg' },
  '10': { tagline: 'Narmadeshwar Shivlings, Jaladhari, Trishul & Kits', image: '/images/devkalash/shivling-shiva.jpg' },
  '11': { tagline: 'Rudraksha, Tulsi, Sphatik Malas & Jaap Counters', image: '/images/devkalash/rudraksha-mala.jpg' },
  '12': { tagline: 'Havan Kunds, Samidha Wood, Guggul, Loban & Herbs', image: '/images/devkalash/copper-havan-kund.jpg' },
  '13': { tagline: 'All-In-One Festival, Vrat & Griha Pravesh Kits', image: '/images/devkalash/festival-pooja-kit.jpg' },
  '14': { tagline: 'Gita, Ramcharitmanas, Puranas, Chalisas & Panchang', image: '/images/devkalash/sacred-grantha.jpg' },
  '15': { tagline: 'Energised Yantras, Om, Swastik & Temple Wall Decor', image: '/images/devkalash/tilak-stamps-coins.jpg' },
  '16': { tagline: 'Samagri Boxes, Danis, Pitambari & Pooja Care', image: '/images/devkalash/haldi-turmeric.jpg' },
  '17': { tagline: 'Shankh Stands, Charan Paduka & Sacred Statues', image: '/images/devkalash/brass-urli-vessel.jpg' },
  '18': { tagline: 'Heavy-Gauge Silver, Brass & Copper Temple Vessels', image: '/images/devkalash/panchpatra-achmani.jpg' },
  '19': { tagline: 'Akhand Battis, Panchdeep Oil, Dhoop Cones & Loban', image: '/images/devkalash/incense-agarbatti.jpg' },
  '20': { tagline: 'Crystal & Black Stone Shivlings, Jalhari & Frames', image: '/images/devkalash/shivling-shiva.jpg' },
  '21': { tagline: 'Laddu Gopal Dresses, Brass Jhulas & Mor Pankh Sets', image: '/images/devkalash/shivling-shiva.jpg' },
  '22': { tagline: 'Banarasi Chunris, Cholas, Crowns & Shringar Boxes', image: '/images/devkalash/navratri-kit.jpg' },
  '23': { tagline: 'Eco Ganesh, Ram Darbar, Hanuman & Navgraha Idols', image: '/images/devkalash/marble-idols-yantra.jpg' },
  '24': { tagline: 'Ekadashi, Pradosh, Chhath & Pitru Tarpan Kits', image: '/images/devkalash/satyanarayan-kit.jpg' },
  '25': { tagline: 'Gauri Shankar Rudraksha, Sphatik & Mantra Lockets', image: '/images/devkalash/rudraksha-mala.jpg' },
  '26': { tagline: 'Temple Pillars, Brass Domes, Bells & Rangoli Setup', image: '/images/devkalash/home-mandir.jpg' },
  '27': { tagline: 'Upanishads, Vedas, Stotras & Digital Mantra Players', image: '/images/devkalash/sacred-grantha.jpg' },
  '28': { tagline: 'Chimneys, Netras, Sankalp Plates & Grinding Stones', image: '/images/devkalash/chandan-stone.jpg' },
  '29': { tagline: 'Marble & Wood Temple Pillars, Deep Stambh & Dhwaja', image: '/images/devkalash/home-mandir.jpg' },
  '30': { tagline: 'Cotton & Silk Dhotis, Sarees, Angavastram & Asans', image: '/images/devkalash/vivah-kit.jpg' },
  '31': { tagline: 'Maharashtrian, Bengali, Gujarati & South Indian Pooja', image: '/images/devkalash/brass-bhog-plate.jpg' },
  '32': { tagline: 'Pure Silver & Heirloom Brass Pooja Offerings & Gift Sets', image: '/images/devkalash/steel-thali.jpg' },
  '33': { tagline: 'Vivah, Griha Pravesh, Namkaran & Sanskar Kits', image: '/images/devkalash/diwali-puja-kit.jpg' },
};

export const CATEGORIES: CategorySeed[] = CATALOG_DATA.categories.map((cat, idx) => {
  const catProds = CATALOG_DATA.products.filter((p) => p.categoryCode === cat.code);
  const prices = catProds.map((p) => p.priceInr);
  const minP = prices.length ? Math.min(...prices) : 49;
  const maxP = prices.length ? Math.max(...prices) : 1999;
  const copy = CATEGORY_COPY[cat.code] || {
    tagline: 'Authentic Indian Temple & Pooja Essentials',
    image: '/images/devkalash/festival-pooja-kit.jpg',
  };

  return {
    code: cat.code,
    slug: cat.slug,
    name: `${cat.code}. ${cat.name}`,
    tagline: copy.tagline,
    description: `${catProds.length} verified DevKalash sacred offerings curated under ${cat.name}.`,
    image_url: copy.image,
    price_range: `₹${minP.toLocaleString('en-IN')} – ₹${maxP.toLocaleString('en-IN')}`,
    sort_order: idx + 1,
  };
});

function buildUsageTip(p: Catalog700ProductRaw): string {
  const code = Number(p.categoryCode);
  if (code === 1 || code === 6 || code === 7) {
    return `Store ${p.name} in a cool, dry mandir drawer after sealing cleanly. Use after morning snanam during daily Sandhya or Sankalp.`;
  }
  if (code === 2 || code === 12 || code === 19) {
    return `Place on a stable brass or stone coaster in a ventilated prayer corner during morning and evening Aarti or Havan rituals.`;
  }
  if (code === 3 || code === 18 || code === 32) {
    return `Wash gently after rituals and wipe dry with a soft cotton cloth; polish brass and copper weekly with Pitambari powder.`;
  }
  if (code === 8 || code === 9 || code === 10 || code === 20 || code === 21 || code === 22 || code === 23) {
    return `Cleanse respectfully with soft dry cloth or pure water before daily abhishek and shringar at your home sanctum.`;
  }
  if (code === 14 || code === 27) {
    return `Keep respectfully on a wooden Rehal / Vyas Peeth or clean mandir shelf above waist height when reading or storing.`;
  }
  return `Follow traditional DevKalash pooja vidhi and keep stored cleanly inside your dedicated home mandir cabinet.`;
}

function buildOrigin(catCode: string): string {
  const origins: Record<string, string> = {
    '01': 'Kashi & Kannauj, India',
    '02': 'Moradabad & Mysuru, India',
    '03': 'Moradabad, Uttar Pradesh',
    '04': 'Jaipur & Saharanpur, India',
    '05': 'Varanasi & Prayagraj, India',
    '06': 'Mathura & Bikaner, India',
    '07': 'Haridwar & Ujjain, India',
    '08': 'Jaipur & Moradabad, India',
    '09': 'Vrindavan & Mathura, India',
    '10': 'Omkareshwar & Kashi, India',
    '11': 'Rishikesh & Varanasi, India',
    '12': 'Haridwar & Moradabad, India',
    '13': 'DevKalash Heritage Hub, Varanasi',
    '14': 'Gorakhpur & Varanasi, India',
    '15': 'Moradabad & Kashi, India',
    '16': 'Saharanpur & Moradabad, India',
    '17': 'Kumbakonam & Moradabad, India',
    '18': 'Kumbakonam & Moradabad, India',
    '19': 'Kannauj & Mysuru, India',
    '20': 'Omkareshwar & Jaipur, India',
    '21': 'Vrindavan, Uttar Pradesh',
    '22': 'Varanasi & Jaipur, India',
    '23': 'Pen, Jaipur & Moradabad',
    '24': 'DevKalash Heritage Hub, Varanasi',
    '25': 'Rishikesh & Haridwar, India',
    '26': 'Jaipur & Saharanpur, India',
    '27': 'Gorakhpur & Pune, India',
    '28': 'Moradabad & Varanasi, India',
    '29': 'Makrana & Jaipur, India',
    '30': 'Kanchipuram & Varanasi, India',
    '31': 'Pune, Kolkata & Kumbakonam',
    '32': 'Jaipur, Salem & Moradabad',
    '33': 'DevKalash Heritage Hub, Varanasi',
  };
  return origins[catCode] || 'Varanasi, India';
}

export const PRODUCTS: ProductSeed[] = CATALOG_DATA.products.map((item, idx) => {
  const origin = buildOrigin(item.categoryCode);
  const stock = item.inStock ? 30 + ((item.id * 7) % 90) : 0;
  const variants: ProductVariant[] = [
    { label: item.unit, price: item.priceInr, mrp: item.mrp, image: item.image },
    {
      label: item.unit.includes('100 g') ? '250 g Value Pack' : item.unit.includes('200 ml') ? '500 ml Family Bottle' : 'Twin Temple Pack',
      price: Math.round((item.priceInr * 1.85) / 5) * 5,
      mrp: Math.round((item.mrp * 1.85) / 5) * 5,
      image: item.image,
    },
  ];

  const tags: string[] = ['DevKalash Verified'];
  if (item.id % 4 === 0) tags.push('Priest Recommended');
  if (item.id % 7 === 0) tags.push('Bestseller');
  if (item.priceInr >= 1500) tags.push('Heirloom Craft');

  return {
    id: item.id,
    slug: item.slug,
    sku: item.sku,
    title: item.name,
    categoryCode: item.categoryCode,
    categorySlug: item.categorySlug,
    short_description: `Authentic temple-grade ${item.name} (${item.unit}) curated for ${item.categoryName.toLowerCase()}.`,
    description: `${item.name} (${item.sku}) is sourced from trusted artisan guilds and heritage suppliers in ${origin}. Packed hygienically in ${item.unit} under strict DevKalash quality standards for daily worship, ceremonies, and festive gifting.`,
    material: item.material,
    dimensions: item.unit.includes('Book') ? '21 × 14 cm' : item.priceInr >= 2000 ? 'Standard Temple Size' : 'Compact Mandir Pack',
    weight: item.unit,
    unit: item.unit,
    origin,
    usage_tip: buildUsageTip(item),
    whats_inside: [
      `1 × ${item.name} (${item.unit})`,
      `SKU: ${item.sku} · Origin: ${origin}`,
      'Protective Moisture-Safe DevKalash Packaging',
    ],
    mrp: item.mrp,
    price: item.priceInr,
    stock,
    rating: item.rating,
    review_count: item.reviewCount,
    tags,
    variants,
    images: [item.image],
    is_featured: idx % 18 === 0 || item.id <= 12,
    is_bestseller: idx % 11 === 0 || [1, 4, 26, 32, 36, 41, 46, 51, 121, 144, 181, 202, 222, 242, 261, 281].includes(item.id),
    is_new_arrival: item.id >= 620 || idx % 19 === 0,
  };
});

export const COUPONS = [
  {
    code: 'SHUBH10',
    description: '10% off across all Pooja Samagri & Brassware orders',
    discount_type: 'percent' as const,
    discount_value: 10,
    min_order_amount: 0,
    max_discount: 1000,
    is_active: 1,
    expires_at: '2027-12-31',
  },
  {
    code: 'FESTIVE200',
    description: 'Flat ₹200 off on orders above ₹1,499',
    discount_type: 'flat' as const,
    discount_value: 200,
    min_order_amount: 1499,
    max_discount: 200,
    is_active: 1,
    expires_at: '2027-12-31',
  },
  {
    code: 'DEVKALASH500',
    description: 'Flat ₹500 off on Grand Ceremony Kits & Mandirs above ₹4,999',
    discount_type: 'flat' as const,
    discount_value: 500,
    min_order_amount: 4999,
    max_discount: 500,
    is_active: 1,
    expires_at: '2027-12-31',
  },
];
