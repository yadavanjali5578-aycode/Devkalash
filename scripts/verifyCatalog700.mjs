import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const jsonPath = path.join(ROOT, 'data/devkalash-700.json');
const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

if (!Array.isArray(data.categories) || data.categories.length !== 33) {
  throw new Error(`Expected 33 categories, found ${data.categories?.length}`);
}
if (!Array.isArray(data.products) || data.products.length !== 700) {
  throw new Error(`Expected 700 products, found ${data.products?.length}`);
}

for (let i = 0; i < 33; i++) {
  const expectedCode = String(i + 1).padStart(2, '0');
  if (data.categories[i].code !== expectedCode) {
    throw new Error(`Category ${i} code mismatch: expected ${expectedCode}, got ${data.categories[i].code}`);
  }
}

const requiredFields = ['id', 'slug', 'sku', 'categoryCode', 'categoryName', 'name', 'priceInr', 'mrp', 'discountPct', 'unit', 'rating', 'reviewCount', 'inStock', 'image'];
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const names = new Set();
const normNames = new Set();
const slugs = new Set();
const skus = new Set();
const imageCounts = new Map();
const badImgRe = /(egg|platter|cartoon|anime|doodle|ambahaldi-wild-turmeric\.jpg|products\/)/i;

for (let i = 0; i < 700; i++) {
  const p = data.products[i];
  if (p.id !== i + 1) throw new Error(`Product ${i} ID mismatch: expected ${i + 1}, got ${p.id}`);
  for (const k of requiredFields) {
    if (p[k] === undefined || p[k] === null || p[k] === '') {
      throw new Error(`Product #${p.id} missing field ${k}`);
    }
  }
  const nName = norm(p.name);
  if (names.has(p.name)) throw new Error(`Duplicate name: ${p.name}`);
  if (normNames.has(nName)) throw new Error(`Duplicate normalized name: ${p.name}`);
  if (slugs.has(p.slug)) throw new Error(`Duplicate slug: ${p.slug}`);
  if (skus.has(p.sku)) throw new Error(`Duplicate sku: ${p.sku}`);
  names.add(p.name);
  normNames.add(nName);
  slugs.add(p.slug);
  skus.add(p.sku);
  imageCounts.set(p.image, (imageCounts.get(p.image) || 0) + 1);

  if (i > 0 && p.image === data.products[i - 1].image) {
    throw new Error(`Adjacent duplicate image at #${data.products[i - 1].id} and #${p.id}: ${p.image}`);
  }

  if (!p.image.startsWith('/images/devkalash/') || badImgRe.test(p.image)) {
    throw new Error(`Invalid or legacy image path on #${p.id} (${p.name}): ${p.image}`);
  }
  const rel = p.image.replace(/^\//, '');
  for (const base of [path.join(ROOT, 'public'), path.join(ROOT, 'client/public'), path.join(ROOT, 'server/public')]) {
    const full = path.join(base, rel);
    if (!fs.existsSync(full) || fs.statSync(full).size < 4000) {
      throw new Error(`Missing or empty asset file: ${full}`);
    }
  }
}

const over3Images = [...imageCounts.entries()].filter(([, count]) => count > 3);
const duplicateImageClustersOver3 = over3Images.length;
if (duplicateImageClustersOver3 > 0) {
  throw new Error(`Found ${duplicateImageClustersOver3} image clusters used >3 times: ${JSON.stringify(over3Images.slice(0, 10))}`);
}

// Verify specific replacement titles for #271 and #552
if (data.products[270]?.name !== 'Kanakadhara Stotram Book') {
  throw new Error(`Expected #271 to be Kanakadhara Stotram Book, got ${data.products[270]?.name}`);
}
if (data.products[551]?.name !== 'Brass Mandap Kalash Pillar') {
  throw new Error(`Expected #552 to be Brass Mandap Kalash Pillar, got ${data.products[551]?.name}`);
}

// Cross-row product repeat & same-row image repeat check (3-col & 4-col rows)
const BESTSELLER_IDS = new Set([1, 4, 26, 32, 36, 41, 46, 51, 121, 144, 181, 202, 222, 242, 261, 281]);
let crossRowDuplicateProducts = 0;
function verifyRowLocked(list, label) {
  const seenRowIds = new Set();
  const seenRowNames = new Set();
  for (let i = 1; i < list.length; i++) {
    if (list[i].image === list[i - 1].image) {
      throw new Error(`Adjacent duplicate image (${label}) at #${list[i - 1].id} and #${list[i].id}: ${list[i].image}`);
    }
  }
  for (const cols of [3, 4]) {
    const rIds = new Set();
    const rNames = new Set();
    for (let start = 0; start < list.length; start += cols) {
      const rowImgs = new Set();
      for (const item of list.slice(start, start + cols)) {
        const nn = norm(item.name);
        if (rIds.has(item.id) || rNames.has(nn)) crossRowDuplicateProducts++;
        rIds.add(item.id);
        rNames.add(nn);
        if (rowImgs.has(item.image)) {
          throw new Error(`Same ${cols}-col row image duplicate (${label}) at #${item.id}: ${item.image}`);
        }
        rowImgs.add(item.image);
      }
    }
    if (rIds.size !== list.length || rNames.size !== list.length) crossRowDuplicateProducts++;
  }
  for (const item of list) {
    seenRowIds.add(item.id);
    seenRowNames.add(norm(item.name));
  }
  if (seenRowIds.size !== list.length || seenRowNames.size !== list.length) crossRowDuplicateProducts++;
}

verifyRowLocked(data.products, 'global id ASC');
const featuredOrder = [...data.products].sort((a, b) => {
  const aIdx = a.id - 1;
  const bIdx = b.id - 1;
  const af = aIdx % 18 === 0 || a.id <= 12 ? 1 : 0;
  const bf = bIdx % 18 === 0 || b.id <= 12 ? 1 : 0;
  if (af !== bf) return bf - af;
  const ab = aIdx % 11 === 0 || BESTSELLER_IDS.has(a.id) ? 1 : 0;
  const bb = bIdx % 11 === 0 || BESTSELLER_IDS.has(b.id) ? 1 : 0;
  if (ab !== bb) return bb - ab;
  return a.id - b.id;
});
verifyRowLocked(featuredOrder, 'featured+bestseller');
for (const cat of data.categories) {
  verifyRowLocked(data.products.filter((p) => p.categoryCode === cat.code), `category ${cat.code}`);
}
if (crossRowDuplicateProducts > 0) {
  throw new Error(`Found ${crossRowDuplicateProducts} cross-row duplicate products!`);
}

// Check legacy artifacts removed
const legacyPaths = [
  path.join(ROOT, 'server/src/db/catalog328.ts'),
  path.join(ROOT, 'server/src/db/productImagesManifest.json'),
  path.join(ROOT, 'scripts/fetchProductImages.js'),
  path.join(ROOT, 'server/public/images/products'),
];
for (const lp of legacyPaths) {
  if (fs.existsSync(lp)) throw new Error(`Legacy path still exists: ${lp}`);
}

// Scan files for forbidden legacy brand variants (built dynamically so this verifier does not match itself)
const forbiddenRe = new RegExp(
  ['punya' + 'setu', 'puny' + 'setu', 'pinya' + 'setu', 'dave' + 'kalash'].join('|'),
  'i'
);
let legacyBrandMatches = 0;
function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) scanDir(full);
    else if (/\.(ts|tsx|json|html|md|yml|yaml|js|mjs)$/i.test(entry.name)) {
      const content = fs.readFileSync(full, 'utf8');
      if (forbiddenRe.test(content)) {
        legacyBrandMatches++;
        throw new Error(`Forbidden legacy brand string found in ${full}`);
      }
    }
  }
}
scanDir(ROOT);

console.log('VERIFICATION PASSED:', {
  totalProducts: data.products.length,
  uniqueNormalizedNames: normNames.size,
  crossRowDuplicateProducts,
  duplicateImageClustersOver3,
  legacyBrandMatches,
  categoriesCount: data.categories.length,
  distinctAssetsUsed: imageCounts.size,
  maxImageReuse: Math.max(...imageCounts.values()),
  firstItem: { id: data.products[0].id, sku: data.products[0].sku, name: data.products[0].name, image: data.products[0].image },
  lastItem: { id: data.products[699].id, sku: data.products[699].sku, name: data.products[699].name, image: data.products[699].image },
});
