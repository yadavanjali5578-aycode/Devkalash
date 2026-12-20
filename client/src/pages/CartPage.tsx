import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Truck, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useStore, FREE_SHIPPING_THRESHOLD } from '../context/StoreContext';
import { formatINR, handleImageError, resolveImageUrl } from '../lib/api';

export const CartPage: React.FC = () => {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    appliedCoupon,
    updateCartQty,
    removeCartItem,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const handleCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = await applyCoupon(couponInput.trim());
    if (ok) setCouponInput('');
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 rounded-full bg-white border border-[#C89B3C]/35 flex items-center justify-center mx-auto mb-5 shadow-xs">
          <ShoppingBag className="w-8 h-8 text-[#5B1A1A]" />
        </div>
        <h1 className="font-display text-3xl font-bold text-[#5B1A1A] mb-2">Your Sacred Cart is Empty</h1>
        <p className="text-sm text-[#6E5A4F] max-w-md mx-auto mb-7">
          Discover pure Bhimseni camphor, Moradabad brassware, and priest-verified pooja trunks crafted for your home mandir.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#5B1A1A] text-white text-sm font-bold hover:bg-[#3F1010] transition-colors"
        >
          <span>Explore Sacred Catalog</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-[#5B1A1A] mb-2">Your Sacred Basket</h1>
      <p className="text-sm text-[#6E5A4F] mb-8">Review your selected offerings and apply festive savings before dispatch.</p>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          {/* Free Shipping Banner */}
          <div className="bg-white rounded-2xl p-4 border border-[#C89B3C]/30 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#2A1810] mb-2">
              <Truck className="w-4 h-4 text-[#D96B27]" />
              {remaining === 0 ? (
                <span className="text-[#5B1A1A]">Complimentary Pan-India Sacred Delivery Unlocked</span>
              ) : (
                <span>Add {formatINR(remaining)} more to unlock Free Shipping above ₹499</span>
              )}
            </div>
            <div className="w-full h-2 bg-[#F4ECE0] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#D96B27] to-[#5B1A1A] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {cart.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-[#C89B3C]/20 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-xs"
            >
              <Link to={`/product/${item.slug}`} className="w-24 h-24 rounded-xl overflow-hidden bg-[#F7EFE3] shrink-0">
                <img src={resolveImageUrl(item.image)} alt={item.title} onError={handleImageError} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D96B27]">
                  {item.categoryName}
                </span>
                <Link
                  to={`/product/${item.slug}`}
                  className="font-editorial text-base sm:text-lg font-bold text-[#2A1810] hover:text-[#5B1A1A] block"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-[#6E5A4F] mt-0.5">Variant: {item.variantLabel}</p>
                <div className="flex items-baseline gap-2 mt-1">
                  <span className="text-sm font-bold text-[#5B1A1A]">{formatINR(item.unitPrice)}</span>
                  {item.unitMrp > item.unitPrice && (
                    <span className="text-xs text-[#6E5A4F] line-through">{formatINR(item.unitMrp)}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between w-full sm:w-auto gap-5">
                <div className="inline-flex items-center border border-[#C89B3C]/35 rounded-xl bg-[#FDF8F0]">
                  <button
                    onClick={() => updateCartQty(item.id, item.quantity - 1)}
                    className="px-3 py-2 text-[#5B1A1A] hover:bg-[#E8D5A7]/40 rounded-l-xl"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3.5 text-sm font-bold">{item.quantity}</span>
                  <button
                    onClick={() => updateCartQty(item.id, item.quantity + 1)}
                    className="px-3 py-2 text-[#5B1A1A] hover:bg-[#E8D5A7]/40 rounded-r-xl"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[80px]">
                  <p className="text-base font-bold text-[#5B1A1A]">{formatINR(item.unitPrice * item.quantity)}</p>
                </div>

                <button
                  onClick={() => removeCartItem(item.id)}
                  aria-label="Remove item"
                  className="p-2 text-[#6E5A4F] hover:text-[#5B1A1A] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#C89B3C]/30 p-6 shadow-sm sticky top-32 space-y-5">
            <h2 className="font-display text-lg font-bold text-[#5B1A1A]">Order Summary</h2>

            {/* Available Coupons */}
            <div className="space-y-2">
              {appliedCoupon ? (
                <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#FDF8F0] border border-[#C89B3C]/40 text-xs">
                  <div className="flex items-center gap-2 font-bold text-[#5B1A1A]">
                    <Tag className="w-4 h-4 text-[#D96B27]" />
                    <span>{appliedCoupon.code} Applied</span>
                  </div>
                  <button onClick={removeCoupon} className="text-[#6E5A4F] hover:text-[#5B1A1A] underline cursor-pointer">
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCoupon} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Enter coupon code"
                    className="flex-1 px-3 py-2.5 rounded-xl border border-[#C89B3C]/35 bg-[#FDF8F0] text-xs uppercase focus:outline-none focus:border-[#5B1A1A]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-[#2A1810] text-white text-xs font-semibold hover:bg-[#5B1A1A] cursor-pointer"
                  >
                    Apply
                  </button>
                </form>
              )}

              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-semibold text-[#4A362B]">Tap to apply sacred offer:</p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => applyCoupon('SHUBH10')}
                    className="px-2.5 py-1 rounded-lg bg-[#FDF8F0] hover:bg-[#EFE4D4] border border-[#C89B3C]/45 text-[11px] font-bold text-[#5B1A1A] cursor-pointer transition-colors"
                  >
                    SHUBH10 <span className="font-medium text-[#4A362B]">(10% off)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyCoupon('FESTIVE200')}
                    className="px-2.5 py-1 rounded-lg bg-[#FDF8F0] hover:bg-[#EFE4D4] border border-[#C89B3C]/45 text-[11px] font-bold text-[#5B1A1A] cursor-pointer transition-colors"
                  >
                    FESTIVE200 <span className="font-medium text-[#4A362B]">(₹200 off ₹1,499+)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyCoupon('DEVKALASH500')}
                    className="px-2.5 py-1 rounded-lg bg-[#FDF8F0] hover:bg-[#EFE4D4] border border-[#C89B3C]/45 text-[11px] font-bold text-[#5B1A1A] cursor-pointer transition-colors"
                  >
                    DEVKALASH500 <span className="font-medium text-[#4A362B]">(₹500 off ₹3,999+)</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#FDF8F0] rounded-xl p-4 border border-[#C89B3C]/25 space-y-3 text-sm">
              <div className="flex justify-between items-center text-[#4A362B]">
                <span>Basket Subtotal</span>
                <span className="font-semibold text-[#2A1810]">{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-emerald-800 font-semibold">
                  <span>Coupon Savings</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-[#4A362B]">
                <span>Delivery Charges</span>
                <span className={`font-semibold ${shippingFee === 0 ? 'text-emerald-800' : 'text-[#2A1810]'}`}>
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between items-center text-lg font-bold text-[#5B1A1A] border-t border-[#C89B3C]/30 pt-3">
                <span>Total Payable</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] text-white text-sm font-bold tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
