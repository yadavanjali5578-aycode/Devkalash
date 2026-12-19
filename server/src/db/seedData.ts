import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RAW_CATALOG_328, RawItemTuple } from './catalog328.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const manifestCandidates = [
  path.join(__dirname, 'productImagesManifest.json'),
  path.resolve(__dirname, '../../src/db/productImagesManifest.json'),
];
const manifestFile = manifestCandidates.find((p) => fs.existsSync(p));
const PRODUCT_IMAGES_MANIFEST: Record<string, string> = manifestFile
  ? JSON.parse(fs.readFileSync(manifestFile, 'utf8'))
  : {};

export interface CategorySeed {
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
  slug: string;
  title: string;
  categorySlug: string;
  short_description: string;
  description: string;
  material: string;
  dimensions: string;
  weight: string;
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
  is_featured?: boolean;
  is_bestseller?: boolean;
  is_new_arrival?: boolean;
}

export const CATEGORIES: CategorySeed[] = [
  {
    slug: 'daily-pooja-tilak-samagri',
    name: 'Daily Pooja & Tilak Samagri',
    tagline: 'Pure Kumkum, Chandan, Akshat, Kalava & Sacred Waters',
    description: '34 authentic temple-grade daily pooja and tilak essentials sourced from Kashi, Mysuru, Kannauj, and Haridwar.',
    image_url: '/images/prod-gangajal-attar.jpg',
    price_range: '₹25 – ₹449',
    sort_order: 1,
  },
  {
    slug: 'diya-batti-tel-ghee',
    name: 'Diya, Batti, Tel & Ghee',
    tagline: 'Pooja Oils, Cow Ghee, Cotton Wicks & Brass Lamps',
    description: '32 illumination essentials spanning pure A2 ghee, panchdeepam oil, hand-rolled wicks, terracotta diyas, and Moradabad brass lamps.',
    image_url: '/images/cat-diyas-lamps.jpg',
    price_range: '₹35 – ₹2,299',
    sort_order: 2,
  },
  {
    slug: 'agarbatti-dhoop-kapoor-fragrance',
    name: 'Agarbatti, Dhoop, Kapoor & Fragrance',
    tagline: 'Natural Incense, Sambrani Cups, Bhimseni Camphor & Dhuni',
    description: '30 charcoal-free floral agarbattis, resin loban, Bhimseni karpoor, and handcrafted brass & wooden censers.',
    image_url: '/images/cat-incense-dhoop.jpg',
    price_range: '₹119 – ₹699',
    sort_order: 3,
  },
  {
    slug: 'havan-yagya-samagri',
    name: 'Havan & Yagya Samagri',
    tagline: 'Copper & Brass Kunds, Navagraha Samidha, Herbs & Dry Fruits',
    description: '61 Vedic fire-ritual items including Kunds, 9-planet Samidha twigs, cow dung uplas, Ayurvedic roots, spices, and wooden ladles.',
    image_url: '/images/cat-havan-yagna.jpg',
    price_range: '₹49 – ₹2,999',
    sort_order: 4,
  },
  {
    slug: 'pooja-bartan-utensils',
    name: 'Pooja Bartan / Utensils',
    tagline: 'Brass & Copper Thalis, Kalash, Bells, Shankh & Urlis',
    description: '30 heirloom metalware and ritual vessels crafted in Moradabad, Kumbakonam, and Rameswaram.',
    image_url: '/images/cat-brass-copper.jpg',
    price_range: '₹89 – ₹2,199',
    sort_order: 5,
  },
  {
    slug: 'kapde-vastra-aasan-mandir',
    name: 'Kapde, Vastra, Aasan & Mandir Setup',
    tagline: 'Chowki Cloths, Chunri, Asan Mats, Chowkis & Home Mandirs',
    description: '26 sanctuary textiles, Kusha/wool meditation mats, carved teakwood chowkis, and wall/floor home mandirs.',
    image_url: '/images/hero-mandir.jpg',
    price_range: '₹75 – ₹10,999',
    sort_order: 6,
  },
  {
    slug: 'mala-rudraksha-jap-sacred',
    name: 'Mala, Rudraksha, Jap & Sacred Items',
    tagline: 'Certified Nepali Rudraksha, Tulsi, Sphatik, Gomti Chakra & Kadas',
    description: '30 authentic japa malas, lab-tested Mukhi Rudrakshas, Bhojpatra, kaudis, Darbha Kusha, and sacred kadas.',
    image_url: '/images/cat-rudraksha.jpg',
    price_range: '₹59 – ₹3,499',
    sort_order: 7,
  },
  {
    slug: 'dry-leaves-herbs-prasad-vrat',
    name: 'Dry Leaves, Herbs, Prasad & Vrat Samagri',
    tagline: 'Tulsi & Bel Patra, Panchmeva, Batasha & Vrat Flours',
    description: '20 pure botanical offerings, traditional temple prasad sweets, modak moulds, and fasting flours.',
    image_url: '/images/cat-tulsi-leaves.jpg',
    price_range: '₹59 – ₹249',
    sort_order: 8,
  },
  {
    slug: 'festival-vrat-sanskar-items',
    name: 'Festival, Vrat & Sanskar Specific Items',
    tagline: 'Ghatasthapana Clayware, Chhath Bamboo, Karwa Chauth & Pitari',
    description: '15 authentic seasonal and lifecycle ritual essentials for Navratri, Chhath Puja, Karwa Chauth, Rakhi, and Nirmalya care.',
    image_url: '/images/prod-brass-urli-panchpatra.jpg',
    price_range: '₹45 – ₹699',
    sort_order: 9,
  },
  {
    slug: 'complete-ready-to-use-pooja-kits',
    name: 'Complete Ready-to-Use Pooja Kits',
    tagline: 'All-In-One Vrat, Sanskar, Griha Pravesh & Vivah Trunks',
    description: '27 priest-vetted complete ceremony boxes spanning daily worship, Satyanarayan Katha, festivals, and grand weddings.',
    image_url: '/images/cat-festival-kits.jpg',
    price_range: '₹499 – ₹9,999',
    sort_order: 10,
  },
  {
    slug: 'religious-books-chanting-devices',
    name: 'Religious Books & Chanting Devices',
    tagline: 'Gita, Ramcharitmanas, Vrat Kathas, Panchang & Mantra Boxes',
    description: '23 bold-print sacred scriptures, Vrat Katha texts, Vikram Samvat calendars, and devotional chanting devices.',
    image_url: '/images/prod-marble-ram-yantra.jpg',
    price_range: '₹45 – ₹1,499',
    sort_order: 11,
  },
];

function makeSlug(title: string, usedSlugs: Set<string>): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  let slug = base;
  let counter = 2;
  while (usedSlugs.has(slug)) {
    slug = `${base}-${counter++}`;
  }
  usedSlugs.add(slug);
  return slug;
}

const EXTRA_GALLERY_BY_SLUG: Record<string, string[]> = {
  'digital-finger-tally-counter': [
    '/images/products/digital-finger-tally-counter.jpg',
    '/images/products/digital-finger-tally-counter-gold.jpg',
  ],
  'brass-akhand-jyot-diya-glass-chimney': [
    '/images/products/brass-akhand-jyot-diya-glass-chimney.jpg',
    '/images/products/brass-kuber-diya.jpg',
    '/images/products/brass-pancharti-diya-5-wick-aarti.jpg',
  ],
  '5-mukhi-rudraksha-mala': [
    '/images/products/5-mukhi-rudraksha-mala.jpg',
    '/images/products/rudraksha-bracelet.jpg',
    '/images/products/1-mukhi-to-14-mukhi-rudraksha-beads.jpg',
  ],
  'kumkum-powder-red': [
    '/images/products/kumkum-powder-red.jpg',
    '/images/products/kumkum-powder-maroon.jpg',
    '/images/products/roli-powder.jpg',
  ],
  'brass-pooja-ghanti-bell': [
    '/images/products/brass-pooja-ghanti-bell.jpg',
    '/images/products/brass-hanging-temple-bell.jpg',
  ],
  'copper-havan-kund': [
    '/images/products/copper-havan-kund.jpg',
    '/images/products/brass-havan-kund.jpg',
  ],
};

function buildVariants(item: RawItemTuple, slug: string): ProductVariant[] {
  const labels = item.variantLabels && item.variantLabels.length > 0 ? item.variantLabels : [item.weight];
  const extraGallery = EXTRA_GALLERY_BY_SLUG[slug];
  return labels.map((label, idx) => {
    const multiplier = idx === 0 ? 1 : idx === 1 ? 1.85 : 2.9;
    const tallyMult = slug === 'digital-finger-tally-counter' && idx === 1 ? 1.1 : multiplier;
    const tallyPrice = slug === 'digital-finger-tally-counter' && idx === 2 ? 179 : Math.round((item.price * tallyMult) / 5) * 5 || item.price;
    const tallyMrp = slug === 'digital-finger-tally-counter' && idx === 2 ? 259 : Math.round((item.mrp * tallyMult) / 5) * 5 || item.mrp;
    return {
      label,
      price: tallyPrice,
      mrp: tallyMrp,
      ...(extraGallery && extraGallery[idx] ? { image: extraGallery[idx] } : {}),
    };
  });
}

function buildUsageTip(item: RawItemTuple): string {
  switch (item.categorySlug) {
    case 'daily-pooja-tilak-samagri':
      return `Store ${item.title} in a cool, dry mandir drawer after sealing tightly. Apply with the ring finger after morning snanam.`;
    case 'diya-batti-tel-ghee':
      return `Trim wick tips cleanly before lighting and place lamps on a non-flammable brass or stone coaster away from curtains.`;
    case 'agarbatti-dhoop-kapoor-fragrance':
      return `Ignite cleanly in a ventilated room and rest on a heatproof brass or Sheesham ash catcher during Sandhya Aarti.`;
    case 'havan-yagya-samagri':
      return `Dry-store in an airtight container and combine with pure cow ghee just prior to Vedic Ahuti offerings.`;
    case 'pooja-bartan-utensils':
      return `Wash gently after rituals and dry immediately with a soft cotton towel; polish weekly with Pitambari or lemon-salt.`;
    case 'kapde-vastra-aasan-mandir':
      return `Reserve strictly for worship use; dust wooden mandirs with a dry microfiber cloth and launder cotton drapes gently.`;
    case 'mala-rudraksha-jap-sacred':
      return `Keep in a clean Gomukhi cotton pouch after japa; lightly brush Rudraksha and wood beads twice yearly with sesame oil.`;
    case 'dry-leaves-herbs-prasad-vrat':
      return `Keep sealed away from kitchen moisture; offer fresh-washed or dry-dusted portions respectfully during morning Bhog.`;
    case 'festival-vrat-sanskar-items':
      return `Prepare your festival altar the evening prior and pair with clean water and fresh flowers on the morning Muhurat.`;
    case 'complete-ready-to-use-pooja-kits':
      return `Follow the enclosed priest-vetted Vidhi checklist; simply add fresh flowers, panchamrit dairy, and seasonal fruits.`;
    default:
      return `Place respectfully on a wooden Rehal / Vyas Peeth or clean shelf above waist height when reciting or storing.`;
  }
}

function buildWhatsInside(item: RawItemTuple): string[] {
  if (item.categorySlug === 'complete-ready-to-use-pooja-kits') {
    return [
      `Complete ${item.title} in DevKalash Keepsake Packaging`,
      'Step-by-Step Illustrated Pooja Vidhi & Mantra Checklist',
      'Hygienically Packed Individual Samagri Pouches & Brass/Copper Essentials',
    ];
  }
  return [
    `1 × ${item.title} (${item.weight})`,
    `Origin Certified: ${item.origin}`,
    'Protective Moisture-Safe DevKalash Packaging',
  ];
}

function buildImages(slug: string): string[] {
  const extra = EXTRA_GALLERY_BY_SLUG[slug];
  if (extra && extra.length > 0) return extra;
  const uniqueLocal = PRODUCT_IMAGES_MANIFEST[slug] || `/images/products/${slug}.jpg`;
  return [uniqueLocal];
}

const usedSlugs = new Set<string>();

export const PRODUCTS: ProductSeed[] = RAW_CATALOG_328.map((item, idx) => {
  const ratingPool = [4.7, 4.8, 4.9, 4.8, 5.0, 4.9];
  const rating = ratingPool[idx % ratingPool.length];
  const reviewCount = 24 + ((idx * 17) % 145);
  const stock = item.stock ?? (idx % 29 === 0 ? 10 : 35 + ((idx * 7) % 85));
  const slug = makeSlug(item.title, usedSlugs);

  return {
    slug,
    title: item.title,
    categorySlug: item.categorySlug,
    short_description: item.summary,
    description: `${item.summary} Sourced directly from master guilds and traditional suppliers in ${item.origin}, this authentic ${item.material.toLowerCase()} offering undergoes strict purity and quality verification at the DevKalash Heritage Hub before reaching your home sanctum.`,
    material: item.material,
    dimensions: item.dimensions,
    weight: item.weight,
    origin: item.origin,
    usage_tip: buildUsageTip(item),
    whats_inside: buildWhatsInside(item),
    mrp: item.mrp,
    price: item.price,
    stock,
    rating,
    review_count: reviewCount,
    tags: item.tags || ['Priest Recommended'],
    variants: buildVariants(item, slug),
    images: buildImages(slug),
    is_featured: Boolean(item.featured),
    is_bestseller: Boolean(item.bestseller),
    is_new_arrival: Boolean(item.newArrival),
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
