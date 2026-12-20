import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, Truck, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore, FREE_SHIPPING_THRESHOLD } from '../context/StoreContext';
import { formatINR, handleImageError, resolveImageUrl } from '../lib/api';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    appliedCoupon,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQty,
    removeCartItem,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [applying, setApplying] = useState(false);
  const navigate = useNavigate();

  if (!cartDrawerOpen) return null;

  const remainingForFree = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    const ok = await applyCoupon(couponInput.trim());
    setApplying(false);
    if (ok) setCouponInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#2A1810]/55 backdrop-blur-xs transition-opacity"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="relative z-10 w-full max-w-md bg-[#FDF8F0] h-full shadow-2xl flex flex-col border-l border-[#C89B3C]/30">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#C89B3C]/25 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#5B1A1A] tracking-wide">
              Your Sacred Cart
            </h2>
            <p className="text-xs text-[#6E5A4F]">
              {cart.length === 0 ? 'No items selected yet' : `${cart.reduce((a, b) => a + b.quantity, 0)} items curated`}
            </p>
          </div>
          <button
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close cart drawer"
            className="w-9 h-9 rounded-full border border-[#C89B3C]/30 flex items-center justify-center text-[#5B1A1A] hover:bg-[#5B1A1A] hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="px-6 py-3 bg-[#F4ECE0] border-b border-[#C89B3C]/20">
          <div className="flex items-center gap-2 text-xs font-medium text-[#2A1810] mb-1.5">
            <Truck className="w-4 h-4 text-[#D96B27]" />
            {remainingForFree === 0 ? (
              <span className="text-[#5B1A1A] font-semibold">
                You have unlocked Complimentary Pan-India Delivery
              </span>
            ) : (
              <span>
                Add <strong className="text-[#5B1A1A]">{formatINR(remainingForFree)}</strong> more for Free Delivery above ₹499
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-[#E8D5A7]/60 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#D96B27] to-[#5B1A1A] transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-full bg-[#F4ECE0] border border-[#C89B3C]/30 flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#5B1A1A]" />
              </div>
              <p className="font-display text-base font-semibold text-[#5B1A1A] mb-1">
                Your Pooja Basket is Empty
              </p>
              <p className="text-xs text-[#6E5A4F] max-w-xs mb-5 leading-relaxed">
                Explore pure Bhimseni camphor, Moradabad brassware, and complete ceremony kits.
              </p>
              <button
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-semibold tracking-wide hover:bg-[#3F1010] transition-colors"
              >
                Explore Pooja Samagri
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl p-3 border border-[#C89B3C]/20 flex gap-3 shadow-xs"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setCartDrawerOpen(false)}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-white border border-[#C89B3C]/20 p-1 flex items-center justify-center shrink-0"
                >
                  <img src={resolveImageUrl(item.image)} alt={item.title} onError={handleImageError} className="w-full h-full object-contain" />
                </Link>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between gap-2">
                    <Link
                      to={`/product/${item.slug}`}
                      onClick={() => setCartDrawerOpen(false)}
                      className="text-sm font-semibold text-[#2A1810] hover:text-[#5B1A1A] line-clamp-2 leading-snug"
                    >
                      {item.title}
                    </Link>
                    <button
                      onClick={() => removeCartItem(item.id)}
                      aria-label="Remove item"
                      className="text-[#6E5A4F] hover:text-[#5B1A1A] shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-[11px] text-[#6E5A4F] mt-0.5">{item.variantLabel}</p>
                  <div className="flex items-center justify-between mt-2.5">
                    <div className="inline-flex items-center border border-[#C89B3C]/35 rounded-lg bg-[#FDF8F0]">
                      <button
                        onClick={() => updateCartQty(item.id, item.quantity - 1)}
                        className="px-2 py-1 text-[#5B1A1A] hover:bg-[#E8D5A7]/40"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.id, item.quantity + 1)}
                        className="px-2 py-1 text-[#5B1A1A] hover:bg-[#E8D5A7]/40"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-[#5B1A1A]">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="bg-white border-t border-[#C89B3C]/25 p-5 space-y-4">
            {/* Coupon Box */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#FDF8F0] border border-[#C89B3C]/40 text-xs">
                <div className="flex items-center gap-2 text-[#5B1A1A] font-semibold">
                  <Tag className="w-3.5 h-3.5 text-[#D96B27]" />
                  <span>
                    {appliedCoupon.code} (-{formatINR(discountAmount)})
                  </span>
                </div>
                <button onClick={removeCoupon} className="text-[#6E5A4F] hover:text-[#5B1A1A] underline">
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon code (e.g. SHUBH10)"
                  className="flex-1 px-3 py-2 text-xs rounded-lg border border-[#C89B3C]/35 bg-[#FDF8F0] focus:outline-none focus:border-[#5B1A1A] uppercase"
                />
                <button
                  type="submit"
                  disabled={applying}
                  className="px-4 py-2 rounded-lg border border-[#5B1A1A] text-[#5B1A1A] text-xs font-semibold hover:bg-[#5B1A1A] hover:text-white transition-colors"
                >
                  Apply
                </button>
              </form>
            )}

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#6E5A4F]">
                <span>Subtotal</span>
                <span className="font-medium text-[#2A1810]">{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Coupon Discount</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E5A4F]">
                <span>Delivery</span>
                <span className="font-medium text-[#2A1810]">
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#5B1A1A] pt-2 border-t border-[#C89B3C]/20">
                <span>Estimated Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="py-2.5 rounded-xl border border-[#5B1A1A] text-[#5B1A1A] text-xs font-semibold hover:bg-[#F4ECE0] transition-colors"
              >
                View Cart
              </button>
              <button
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="py-2.5 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Checkout</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
