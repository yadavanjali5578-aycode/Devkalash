import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Heart,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Check,
  Plus,
  Minus,
  MapPin,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { apiFetch, formatINR, handleImageError, resolveImageUrl } from '../lib/api';
import { Product, Review } from '../types';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [frequentlyBought, setFrequentlyBought] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeImage, setActiveImage] = useState(0);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });
  const [selectedVariant, setSelectedVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'vidhi' | 'reviews'>('description');

  // Pincode Checker
  const [pincode, setPincode] = useState('');
  const [deliveryResult, setDeliveryResult] = useState<string | null>(null);

  // Review Form
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setActiveImage(0);
    setQty(1);
    setDeliveryResult(null);

    apiFetch<{
      product: Product;
      reviews: Review[];
      related: Product[];
      frequentlyBoughtTogether: Product[];
    }>(`/api/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setReviews(res.reviews);
        setRelated(res.related);
        setFrequentlyBought(res.frequentlyBoughtTogether);
        setSelectedVariant(res.product.variants[0]?.label || 'Standard');
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-[4/3] bg-[#EFE6D8] rounded-2xl" />
          <div className="space-y-4">
            <div className="h-5 w-32 bg-[#EFE6D8] rounded" />
            <div className="h-9 w-3/4 bg-[#EFE6D8] rounded" />
            <div className="h-24 w-full bg-[#EFE6D8] rounded" />
            <div className="h-12 w-1/2 bg-[#EFE6D8] rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#5B1A1A] mb-3">Sacred Item Not Found</h1>
        <Link to="/shop" className="px-6 py-3 rounded-xl bg-[#5B1A1A] text-white text-sm font-semibold">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const activeVariantObj = product.variants.find((v) => v.label === selectedVariant);
  const currentPrice = activeVariantObj ? activeVariantObj.price : product.price;
  const currentMrp = activeVariantObj ? activeVariantObj.mrp : product.mrp;
  const discountPct = currentMrp > currentPrice ? Math.round(((currentMrp - currentPrice) / currentMrp) * 100) : 0;
  const wishlisted = isInWishlist(product.id);

  const handleVariantSelect = (vLabel: string) => {
    setSelectedVariant(vLabel);
    const vObj = product.variants.find((v) => v.label === vLabel);
    if (vObj?.image) {
      const idx = product.images.indexOf(vObj.image);
      if (idx >= 0) setActiveImage(idx);
    }
  };

  const handlePincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      showToast('Please enter a valid 6-digit Indian pincode.', 'error');
      return;
    }
    const metroPrefix = ['11', '40', '41', '56', '60', '70', '50', '30', '22'];
    const isMetro = metroPrefix.some((p) => pincode.startsWith(p));
    const deliveryDate = new Date(Date.now() + (isMetro ? 2 : 4) * 86400 * 1000).toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
    setDeliveryResult(
      `Estimated delivery to ${pincode} by ${deliveryDate}. ${
        isMetro ? 'Express Sacred Dispatch available.' : 'Standard Insured Pan-India Courier.'
      }`
    );
  };

  const handleBuyNow = async () => {
    await addToCart(product, qty, selectedVariant, false);
    navigate('/checkout');
  };

  const handleAddBundle = async () => {
    await addToCart(product, 1, selectedVariant, false);
    for (const item of frequentlyBought.slice(0, 2)) {
      await addToCart(item, 1, item.variants[0]?.label, false);
    }
    showToast('Added curated bundle items to your cart.');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Please sign in to submit a verified devotee review.', 'info');
      navigate('/auth');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await apiFetch<{ review: Review; rating: number; reviewCount: number }>(
        `/api/products/${product.id}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({
            rating: reviewRating,
            title: reviewTitle,
            comment: reviewComment,
          }),
        }
      );
      setReviews((prev) => [res.review, ...prev]);
      setProduct((prev) => (prev ? { ...prev, rating: res.rating, reviewCount: res.reviewCount } : prev));
      setReviewTitle('');
      setReviewComment('');
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-2 text-xs text-[#6E5A4F] mb-6 flex-wrap">
        <Link to="/" className="hover:text-[#5B1A1A]">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/shop?category=${product.categorySlug}`} className="hover:text-[#5B1A1A]">
          {product.categoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-[#5B1A1A] font-semibold truncate max-w-xs">{product.title}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mb-14">
        {/* Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className="relative aspect-square rounded-2xl overflow-hidden bg-white p-5 border border-[#C89B3C]/25 shadow-sm cursor-zoom-in flex items-center justify-center"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y, active: true });
            }}
            onMouseLeave={() => setZoomOrigin((prev) => ({ ...prev, active: false }))}
          >
            <img
              src={resolveImageUrl(product.images[activeImage] || product.images[0])}
              alt={product.title}
              onError={handleImageError}
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
              className={`w-full h-full object-contain transition-transform duration-200 ${
                zoomOrigin.active ? 'scale-150' : 'scale-100'
              }`}
            />
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  onClick={() => setActiveImage(idx)}
                  className={`aspect-square rounded-xl overflow-hidden bg-white p-1.5 border-2 transition-all cursor-pointer ${
                    idx === activeImage ? 'border-[#5B1A1A] shadow-md' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={resolveImageUrl(img)} alt={`${product.title} view ${idx + 1}`} onError={handleImageError} className="w-full h-full object-contain" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D96B27]">
              {product.categoryName}
            </span>
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full bg-white border border-[#C89B3C]/40 text-[11px] font-semibold text-[#5B1A1A]"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2A1810] leading-snug mb-3">
            {product.title}
          </h1>

          <div className="flex items-center gap-4 mb-4">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FDF8F0] border border-[#C89B3C]/35">
              <Star className="w-4 h-4 fill-[#C89B3C] text-[#C89B3C]" />
              <span className="text-sm font-bold text-[#2A1810]">{product.rating.toFixed(1)}</span>
              <span className="text-xs text-[#6E5A4F]">({product.reviewCount} verified reviews)</span>
            </div>
            <span className={`text-xs font-semibold ${product.stock > 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              {product.stock > 0 ? `In Stock (${product.stock} ready to dispatch)` : 'Currently Out of Stock'}
            </span>
          </div>

          <p className="text-sm text-[#6E5A4F] leading-relaxed mb-5">{product.shortDescription}</p>

          {/* Price Block */}
          <div className="p-4 rounded-2xl bg-white border border-[#C89B3C]/25 mb-5">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-bold text-[#5B1A1A]">{formatINR(currentPrice)}</span>
              {currentMrp > currentPrice && (
                <>
                  <span className="text-base text-[#6E5A4F] line-through">{formatINR(currentMrp)}</span>
                  <span className="text-xs font-bold text-[#D96B27]">
                    You save {formatINR(currentMrp - currentPrice)} ({discountPct}%)
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-[#6E5A4F] mt-1">Inclusive of all taxes. Origin: {product.origin}</p>
          </div>

          {/* Variant Selector */}
          {product.variants.length > 0 && (
            <div className="mb-5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#2A1810] block mb-2">
                Select Size / Pack: <span className="text-[#5B1A1A]">{selectedVariant}</span>
              </label>
              <div className="flex flex-wrap gap-2.5">
                {product.variants.map((v) => (
                  <button
                    key={v.label}
                    onClick={() => handleVariantSelect(v.label)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      selectedVariant === v.label
                        ? 'bg-[#5B1A1A] text-white border-[#5B1A1A] shadow-xs'
                        : 'bg-white text-[#2A1810] border-[#C89B3C]/35 hover:border-[#5B1A1A]'
                    }`}
                  >
                    {v.label} — {formatINR(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Qty & Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="inline-flex items-center border border-[#C89B3C]/40 rounded-xl bg-white">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-3 text-[#5B1A1A] hover:bg-[#F4ECE0] rounded-l-xl"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 text-sm font-bold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="px-3.5 py-3 text-[#5B1A1A] hover:bg-[#F4ECE0] rounded-r-xl"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => addToCart(product, qty, selectedVariant, true)}
              disabled={product.stock === 0}
              className="flex-1 min-w-[160px] py-3.5 px-6 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] disabled:opacity-50 text-white text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>

            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              className="py-3.5 px-6 rounded-xl bg-[#C89B3C] hover:bg-[#D96B27] disabled:opacity-50 text-[#2A1810] hover:text-white text-sm font-bold tracking-wide transition-colors cursor-pointer"
            >
              Buy Now
            </button>

            <button
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
              className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                wishlisted
                  ? 'bg-[#5B1A1A] text-white border-[#5B1A1A]'
                  : 'bg-white text-[#5B1A1A] border-[#C89B3C]/40 hover:bg-[#F4ECE0]'
              }`}
            >
              <Heart className={`w-5 h-5 ${wishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Pincode Delivery Checker */}
          <div className="p-4 rounded-2xl bg-[#F4ECE0]/70 border border-[#C89B3C]/25 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2A1810]">
              <MapPin className="w-4 h-4 text-[#5B1A1A]" />
              <span>Check Delivery Estimate by Pincode</span>
            </div>
            <form onSubmit={handlePincodeCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit pincode (e.g. 411001)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs focus:outline-none focus:border-[#5B1A1A]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#2A1810] text-white text-xs font-semibold hover:bg-[#5B1A1A] cursor-pointer"
              >
                Check
              </button>
            </form>
            {deliveryResult && (
              <p className="text-xs text-emerald-800 font-medium flex items-center gap-1.5">
                <Truck className="w-4 h-4 shrink-0" />
                <span>{deliveryResult}</span>
              </p>
            )}
            <div className="flex items-center gap-4 pt-1 text-[11px] text-[#6E5A4F]">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5B1A1A]" /> Hygienic Priest-Grade Packing
              </span>
              <span className="flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#5B1A1A]" /> Free Delivery Above ₹499
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabbed Details */}
      <section className="bg-white rounded-2xl border border-[#C89B3C]/25 overflow-hidden mb-14 shadow-xs">
        <div className="flex overflow-x-auto border-b border-[#C89B3C]/20 bg-[#FDF8F0]">
          {[
            { id: 'description', label: 'Sacred Description' },
            { id: 'specs', label: "What's Inside & Specs" },
            { id: 'vidhi', label: 'How to Use (Pooja Vidhi Tip)' },
            { id: 'reviews', label: `Customer Reviews (${reviews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-6 py-4 text-xs sm:text-sm font-bold whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#5B1A1A] text-[#5B1A1A] bg-white'
                  : 'border-transparent text-[#6E5A4F] hover:text-[#2A1810]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 sm:p-8">
          {activeTab === 'description' && (
            <div className="max-w-3xl space-y-4">
              <h2 className="font-display text-xl font-bold text-[#5B1A1A]">About This Offering</h2>
              <p className="text-sm text-[#2A1810] leading-relaxed">{product.description}</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#C89B3C]/15">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#6E5A4F] block">Material</span>
                  <span className="text-sm font-semibold text-[#2A1810]">{product.material}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#6E5A4F] block">Dimensions</span>
                  <span className="text-sm font-semibold text-[#2A1810]">{product.dimensions}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#6E5A4F] block">Weight</span>
                  <span className="text-sm font-semibold text-[#2A1810]">{product.weight}</span>
                </div>
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#6E5A4F] block">Origin</span>
                  <span className="text-sm font-semibold text-[#2A1810]">{product.origin}</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-display text-lg font-bold text-[#5B1A1A] mb-3">What's Included</h3>
                <ul className="space-y-2.5">
                  {product.whatsInside.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#2A1810]">
                      <Check className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#5B1A1A] mb-3">Craft Specifications</h3>
                <dl className="divide-y divide-[#C89B3C]/15 text-sm">
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-[#6E5A4F]">Primary Material</dt>
                    <dd className="font-semibold text-[#2A1810]">{product.material}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-[#6E5A4F]">Dimensions</dt>
                    <dd className="font-semibold text-[#2A1810]">{product.dimensions}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-[#6E5A4F]">Net Weight</dt>
                    <dd className="font-semibold text-[#2A1810]">{product.weight}</dd>
                  </div>
                  <div className="py-2.5 flex justify-between">
                    <dt className="text-[#6E5A4F]">Craft Origin</dt>
                    <dd className="font-semibold text-[#2A1810]">{product.origin}</dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'vidhi' && (
            <div className="max-w-3xl bg-[#FDF8F0] rounded-2xl p-6 border border-[#C89B3C]/30">
              <div className="flex items-center gap-2 text-[#5B1A1A] font-display font-bold text-lg mb-2">
                <Sparkles className="w-5 h-5 text-[#D96B27]" />
                <span>Priest-Recommended Usage & Care</span>
              </div>
              <p className="text-sm text-[#2A1810] leading-relaxed">{product.usageTip}</p>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                {reviews.map((rev) => (
                  <div key={rev.id} className="p-4 rounded-xl bg-[#FDF8F0] border border-[#C89B3C]/20">
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-[#C89B3C] text-[#C89B3C]" />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#6E5A4F]">{rev.created_at.slice(0, 10)}</span>
                    </div>
                    <h4 className="text-sm font-bold text-[#2A1810]">{rev.title}</h4>
                    <p className="text-xs text-[#6E5A4F] mt-1 leading-relaxed">{rev.comment}</p>
                    <p className="text-[11px] font-semibold text-[#5B1A1A] mt-2">
                      {rev.author_name} — Verified Devotee
                    </p>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-5 bg-[#FDF8F0] rounded-2xl p-5 border border-[#C89B3C]/30 self-start">
                <h3 className="font-display text-base font-bold text-[#5B1A1A] mb-3">
                  Share Your Experience
                </h3>
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-[#2A1810] block mb-1">Rating</label>
                    <select
                      value={reviewRating}
                      onChange={(e) => setReviewRating(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs"
                    >
                      <option value={5}>5 Stars — Auspicious & Pure</option>
                      <option value={4}>4 Stars — Very Good</option>
                      <option value={3}>3 Stars — Satisfactory</option>
                      <option value={2}>2 Stars — Needs Improvement</option>
                      <option value={1}>1 Star — Poor</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="Review headline"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs"
                  />
                  <textarea
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Describe the quality, finish, or fragrance..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold hover:bg-[#3F1010] cursor-pointer"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Frequently Bought Together */}
      {frequentlyBought.length > 0 && (
        <section className="bg-[#F4ECE0]/80 rounded-2xl border border-[#C89B3C]/25 p-6 sm:p-8 mb-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#D96B27]">
                Complete Your Ritual
              </span>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#5B1A1A]">
                Frequently Bought Together
              </h2>
            </div>
            <button
              onClick={handleAddBundle}
              className="px-5 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold hover:bg-[#3F1010] cursor-pointer"
            >
              Add Main + 2 Pairings to Cart
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {frequentlyBought.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold text-[#5B1A1A] mb-6">
            Similar Offerings from {product.categoryName}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
