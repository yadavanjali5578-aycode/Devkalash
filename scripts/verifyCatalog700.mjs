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
const names = new Set();
const slugs = new Set();
const skus = new Set();
const badImgRe = /(egg|platter|cartoon|anime|doodle|ambahaldi-wild-turmeric\.jpg|products\/)/i;

for (let i = 0; i < 700; i++) {
  const p = data.products[i];
  if (p.id !== i + 1) throw new Error(`Product ${i} ID mismatch: expected ${i + 1}, got ${p.id}`);
  for (const k of requiredFields) {
    if (p[k] === undefined || p[k] === null || p[k] === '') {
      throw new Error(`Product #${p.id} missing field ${k}`);
    }
  }
  if (names.has(p.name)) throw new Error(`Duplicate name: ${p.name}`);
  if (slugs.has(p.slug)) throw new Error(`Duplicate slug: ${p.slug}`);
  if (skus.has(p.sku)) throw new Error(`Duplicate sku: ${p.sku}`);
  names.add(p.name);
  slugs.add(p.slug);
  skus.add(p.sku);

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
function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) scanDir(full);
    else if (/\.(ts|tsx|json|html|md|yml|yaml|js|mjs)$/i.test(entry.name)) {
      const content = fs.readFileSync(full, 'utf8');
      if (forbiddenRe.test(content)) {
        throw new Error(`Forbidden legacy brand string found in ${full}`);
      }
    }
  }
}
scanDir(ROOT);

console.log('VERIFICATION PASSED:', {
  productsCount: data.products.length,
  categoriesCount: data.categories.length,
  firstItem: { id: data.products[0].id, sku: data.products[0].sku, name: data.products[0].name, image: data.products[0].image },
  lastItem: { id: data.products[699].id, sku: data.products[699].sku, name: data.products[699].name, image: data.products[699].image },
  legacyFilesRemaining: 0,
  forbiddenBrandOccurrences: 0,
  badImagePaths: 0,
});
