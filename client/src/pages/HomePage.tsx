import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
  Award,
  Sparkles,
  ArrowRight,
  Star,
  Check,
} from 'lucide-react';
import { apiFetch, dedupeProducts, formatINR, handleImageError, resolveImageUrl } from '../lib/api';
import { Category, Product } from '../types';
import { ProductCard } from '../components/ProductCard';
import { CategoryGridSkeleton, ProductGridSkeleton } from '../components/Skeletons';

const HERO_SLIDES = [
  {
    eyebrow: 'SACRED HERITAGE & HOME MANDIRS',
    title: 'Craft Your Home Sanctum with Timeless Devotion',
    subtitle:
      '700 temple-grade pooja offerings across 33 sacred categories — pure brass murtis, Moradabad engraved thalis, and lab-tested daily essentials.',
    image: '/images/devkalash/home-mandir.jpg',
    primaryCta: { label: 'Shop Essentials', to: '/shop?category=01-daily-pooja-tilak-chandan' },
    secondaryCta: { label: 'Explore Festival Kits', to: '/shop?category=13-festival-special-pooja-kits' },
  },
  {
    eyebrow: 'CURATED CEREMONY & FESTIVAL TRUNKS',
    title: 'Complete Pooja Boxes Vetted by Vedic Acharyas',
    subtitle:
      'From daily worship kits to grand Vivah & Griha Pravesh trunks — packaged cleanly in heirloom maroon velvet keepsake boxes.',
    image: '/images/devkalash/diwali-puja-kit.jpg',
    primaryCta: { label: 'Explore Festival Kits', to: '/shop?category=13-festival-special-pooja-kits' },
    secondaryCta: { label: 'Shop Diwali Editions', to: '/product/diwali-lakshmi-pooja-kit' },
  },
  {
    eyebrow: 'MORADABAD & KUMBAKONAM ARTISAN METALWARE',
    title: 'Heavy-Gauge Brass & 999 Pure Copper Craft',
    subtitle:
      'Hand-hammered copper kalash, resonant Garuda bells, and floating lotus urlis built to grace generations of morning Sandhya and Aarti.',
    image: '/images/devkalash/brass-urli-vessel.jpg',
    primaryCta: { label: 'Shop Pooja Bartan', to: '/shop?category=03-pooja-bartan-accessories' },
    secondaryCta: { label: 'View All Offerings', to: '/shop' },
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Deshmukh',
    city: 'Pune, Maharashtra',
    product: 'Griha Pravesh Grand Brass & Havan Kit',
    quote:
      'Our family pandit was genuinely impressed by the completeness of the 42-item trunk. The copper havan kund and Navagraha samidha saved us days of running between markets.',
  },
  {
    name: 'Raghavendra Rao',
    city: 'Bengaluru, Karnataka',
    product: 'Moradabad Engraved 9-Piece Brass Thali',
    quote:
      'The weight and finish of the brass are extraordinary—no sharp edges, authentic gold lustre, and packed thoughtfully in velvet without messy thermocol.',
  },
  {
    name: 'Kavita Singhania',
    city: 'Kolkata, West Bengal',
    product: 'Bhimseni Camphor & Cow Ghee Battis',
    quote:
      'Finally a brand offering real pine Bhimseni camphor that leaves zero black soot on our marble mandir ceiling. We reorder every single month.',
  },
];

export const HomePage: React.FC = () => {
  const [slide, setSlide] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bestsellers, setBestsellers] = useState<Product[]>([]);
  const [kits, setKits] = useState<Product[]>([]);
  const [premiumCollection, setPremiumCollection] = useState<Product[]>([]);
  const [newArrivals, setNewArrivals] = useState<Product[]>([]);
  const [showAllCats, setShowAllCats] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    Promise.all([
      apiFetch<{ categories: Category[] }>('/api/categories'),
      apiFetch<{ products: Product[] }>('/api/products?bestseller=true&limit=8'),
      apiFetch<{ products: Product[] }>('/api/products?category=13-festival-special-pooja-kits&limit=6'),
      apiFetch<{ products: Product[] }>('/api/products?minPrice=1500&sort=price_desc&limit=4'),
      apiFetch<{ products: Product[] }>('/api/products?newArrival=true&limit=4'),
    ])
      .then(([catRes, bestRes, kitRes, premRes, newRes]) => {
        setCategories(catRes.categories);
        setBestsellers(dedupeProducts(bestRes.products));
        setKits(dedupeProducts(kitRes.products));
        setPremiumCollection(dedupeProducts(premRes.products));
        setNewArrivals(dedupeProducts(newRes.products));
      })
      .finally(() => setLoading(false));
  }, []);

  const currentHero = HERO_SLIDES[slide];

  return (
    <div>
      {/* 1. Full-Width Editorial Hero Carousel */}
      <section className="relative h-[500px] sm:h-[580px] lg:h-[640px] overflow-hidden bg-[#2A1810]">
        {HERO_SLIDES.map((item, idx) => (
          <img
            key={item.title}
            src={resolveImageUrl(item.image)}
            alt={item.title}
            onError={handleImageError}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${
              idx === slide ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-[#1F0B08]/90 via-[#2A1810]/65 to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-16 lg:px-20 h-full flex items-center">
          <div className="max-w-2xl text-[#FDF8F0]">
            <span className="inline-block px-3.5 py-1 rounded-full border border-[#C89B3C]/60 bg-[#5B1A1A]/75 text-[#E8D5A7] text-[11px] font-semibold tracking-[0.18em] uppercase mb-5">
              {currentHero.eyebrow}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.12] text-white mb-5">
              {currentHero.title}
            </h1>
            <p className="text-sm sm:text-base text-[#FDF8F0]/85 leading-relaxed mb-8 max-w-xl">
              {currentHero.subtitle}
            </p>
            <div className="flex flex-wrap gap-3.5">
              <Link
                to={currentHero.primaryCta.to}
                className="px-7 py-3.5 rounded-xl bg-[#C89B3C] hover:bg-[#D96B27] text-[#2A1810] hover:text-white text-sm font-bold tracking-wide transition-colors shadow-lg inline-flex items-center gap-2"
              >
                <span>{currentHero.primaryCta.label}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={currentHero.secondaryCta.to}
                className="px-7 py-3.5 rounded-xl border border-[#E8D5A7]/70 bg-[#2A1810]/40 hover:bg-white hover:text-[#5B1A1A] text-white text-sm font-semibold tracking-wide transition-colors backdrop-blur-xs"
              >
                {currentHero.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>

        {/* Carousel Controls */}
        <button
          onClick={() => setSlide((slide - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
          aria-label="Previous slide"
          className="hidden sm:flex absolute left-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[#2A1810]/55 hover:bg-[#5B1A1A] text-white border border-[#C89B3C]/40 items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={() => setSlide((slide + 1) % HERO_SLIDES.length)}
          aria-label="Next slide"
          className="hidden sm:flex absolute right-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-[#2A1810]/55 hover:bg-[#5B1A1A] text-white border border-[#C89B3C]/40 items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlide(idx)}
              aria-label={`Go to slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === slide ? 'w-8 bg-[#C89B3C]' : 'w-2 bg-white/50 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Trust Badges Bar */}
      <section className="bg-white border-y border-[#C89B3C]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: ShieldCheck,
              title: '100% Authentic Samagri',
              desc: 'Temple-grade purity & zero synthetic dyes',
            },
            {
              icon: Truck,
              title: 'Pan-India Sacred Delivery',
              desc: 'Complimentary shipping above ₹499',
            },
            {
              icon: Award,
              title: 'Artisan Brass & Copper',
              desc: 'Handcrafted in Moradabad & Kumbakonam',
            },
            {
              icon: Sparkles,
              title: 'Secure UPI & COD',
              desc: 'Razorpay UPI, Cards & Cash on Delivery',
            },
          ].map((badge) => (
            <div key={badge.title} className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#FDF8F0] border border-[#C89B3C]/35 flex items-center justify-center shrink-0">
                <badge.icon className="w-5 h-5 text-[#5B1A1A]" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-[#2A1810]">{badge.title}</p>
                <p className="text-[11px] sm:text-xs text-[#6E5A4F] mt-0.5">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Shop by Category Visual Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B27]">
              Thirty-Three Sacred Verticals
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#5B1A1A] mt-1">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="text-xs font-bold uppercase tracking-wider text-[#5B1A1A] hover:text-[#D96B27] inline-flex items-center gap-1.5"
          >
            <span>Browse Full Catalog (700 Items)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <CategoryGridSkeleton count={8} />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(showAllCats ? categories : categories.slice(0, 12)).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shop?category=${cat.slug}`}
                  className="group relative rounded-2xl overflow-hidden bg-white border border-[#C89B3C]/25 shadow-sm hover:shadow-xl transition-all"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#F7EFE3]">
                    <img
                      src={resolveImageUrl(cat.image_url)}
                      alt={cat.name}
                      onError={handleImageError}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[11px] font-bold text-[#D96B27] tracking-wide">
                        {cat.price_range}
                      </span>
                      <span className="text-[11px] text-[#6E5A4F]">
                        {cat.product_count} offerings
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#2A1810] group-hover:text-[#5B1A1A] transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-[#6E5A4F] line-clamp-2 mt-1 leading-relaxed">
                      {cat.tagline}
                    </p>
                  </div>
                </Link>
              ))}
            </div>

            {categories.length > 12 && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setShowAllCats((v) => !v)}
                  className="px-6 py-2.5 rounded-xl border border-[#5B1A1A] text-[#5B1A1A] hover:bg-[#5B1A1A] hover:text-white text-xs font-bold tracking-wide transition-colors cursor-pointer"
                >
                  {showAllCats ? 'Show Featured 12 Categories' : `View All ${categories.length} Categories`}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* 4. Curated Festival & Ceremony Kits */}
      <section className="bg-[#F4ECE0]/80 border-y border-[#C89B3C]/25 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B27]">
                All-In-One Ritual Boxes
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#5B1A1A] mt-1">
                Curated Festival & Ceremony Kits
              </h2>
              <p className="text-sm text-[#6E5A4F] mt-1.5 max-w-2xl">
                Priest-verified complete ritual trunks with printed Vidhi guides and up to 25% bundle savings.
              </p>
            </div>
            <Link
              to="/shop?category=13-festival-special-pooja-kits"
              className="px-5 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-semibold tracking-wide hover:bg-[#3F1010] transition-colors self-start sm:self-auto"
            >
              View All Kits
            </Link>
          </div>

          {loading ? (
            <ProductGridSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {kits.map((kit) => (
                <Link
                  key={kit.id}
                  to={`/product/${kit.slug}`}
                  className="card-luxury rounded-2xl overflow-hidden flex flex-col group"
                >
                  <div className="relative aspect-square overflow-hidden bg-white p-3 border-b border-[#C89B3C]/15 flex items-center justify-center">
                    <img
                      src={resolveImageUrl(kit.images[0])}
                      alt={kit.title}
                      onError={handleImageError}
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 flex gap-2">
                      <span className="px-3 py-1 rounded-full bg-[#5B1A1A] text-white text-[11px] font-bold">
                        Save {formatINR(kit.mrp - kit.price)}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display text-lg font-bold text-[#2A1810] group-hover:text-[#5B1A1A] leading-snug mb-2">
                      {kit.title}
                    </h3>
                    <p className="text-xs text-[#6E5A4F] mb-3 leading-relaxed">
                      {kit.shortDescription}
                    </p>
                    <ul className="space-y-1 mb-4">
                      {kit.whatsInside.slice(0, 3).map((item) => (
                        <li key={item} className="text-xs text-[#2A1810] flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#D96B27] shrink-0" />
                          <span className="truncate">{item}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-3 border-t border-[#C89B3C]/20 flex items-center justify-between">
                      <div>
                        <span className="text-xl font-bold text-[#5B1A1A]">{formatINR(kit.price)}</span>
                        <span className="text-xs text-[#6E5A4F] line-through ml-2">{formatINR(kit.mrp)}</span>
                      </div>
                      <span className="text-xs font-bold text-[#5B1A1A] group-hover:text-[#D96B27] inline-flex items-center gap-1">
                        Inspect Kit <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. Bestsellers */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B27]">
              Devotee Favorites
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#5B1A1A] mt-1">
              Most-Ordered Daily & Temple Staples
            </h2>
          </div>
          <Link
            to="/shop?bestseller=true"
            className="text-xs font-bold uppercase tracking-wider text-[#5B1A1A] hover:text-[#D96B27] inline-flex items-center gap-1.5"
          >
            <span>Shop All Bestsellers</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {bestsellers.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Premium Brass & Home Mandir Collection (₹1,500 - ₹10,999) */}
      <section className="bg-[#5B1A1A] text-[#FDF8F0] py-16 border-y border-[#C89B3C]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#E8D5A7]">
                Heirloom Collection (₹1,500 – ₹10,999)
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-white mt-1">
                Premium Brass & Home Mandir Sanctuaries
              </h2>
              <p className="text-sm text-[#E8D5A7]/80 mt-1.5 max-w-2xl">
                Invest in museum-grade Chola bronze murtis, silver-plated wedding hampers, and solid brass mandir essentials built to outlast generations.
              </p>
            </div>
            <Link
              to="/shop?minPrice=1500"
              className="px-6 py-3 rounded-xl bg-[#C89B3C] hover:bg-[#D96B27] text-[#2A1810] hover:text-white text-xs font-bold tracking-wide transition-colors self-start md:self-auto"
            >
              Explore Heirloom Pieces
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {premiumCollection.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 7. New Arrivals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B27]">
              Fresh from Artisan Guilds
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#5B1A1A] mt-1">
              New Sacred Arrivals
            </h2>
          </div>
          <Link
            to="/shop?sort=newest"
            className="text-xs font-bold uppercase tracking-wider text-[#5B1A1A] hover:text-[#D96B27] inline-flex items-center gap-1.5"
          >
            <span>Explore New Editions</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 8. Customer Testimonials */}
      <section className="bg-white border-t border-[#C89B3C]/25 py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B27]">
              Trusted Across 18,000+ Indian Homes
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-[#5B1A1A] mt-1">
              Words from Our Devotee Families
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="rounded-2xl bg-[#FDF8F0] border border-[#C89B3C]/30 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#C89B3C] text-[#C89B3C]" />
                    ))}
                  </div>
                  <p className="font-editorial text-sm sm:text-base text-[#2A1810] leading-relaxed italic mb-5">
                    "{t.quote}"
                  </p>
                </div>
                <div className="pt-4 border-t border-[#C89B3C]/20">
                  <p className="text-sm font-bold text-[#5B1A1A]">{t.name}</p>
                  <p className="text-[11px] text-[#6E5A4F]">
                    {t.city} — {t.product}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
