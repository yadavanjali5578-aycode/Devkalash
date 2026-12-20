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
  duplicateImageClustersOver3,
  legacyBrandMatches,
  categoriesCount: data.categories.length,
  distinctAssetsUsed: imageCounts.size,
  maxImageReuse: Math.max(...imageCounts.values()),
  firstItem: { id: data.products[0].id, sku: data.products[0].sku, name: data.products[0].name, image: data.products[0].image },
  lastItem: { id: data.products[699].id, sku: data.products[699].sku, name: data.products[699].name, image: data.products[699].image },
});
