import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Truck,
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { apiFetch, formatINR, handleImageError, resolveImageUrl } from '../lib/api';
import { Address, Order } from '../types';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const { cart, subtotal, discountAmount, appliedCoupon, clearCart } = useStore();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);

  const [address, setAddress] = useState({
    full_name: user?.name || '',
    phone: user?.phone || '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
  });

  const [deliveryOption, setDeliveryOption] = useState<'Standard' | 'Express Sacred Dispatch'>('Standard');
  const [paymentMethod, setPaymentMethod] = useState<'UPI / Razorpay' | 'Cash on Delivery'>('UPI / Razorpay');
  const [upiId, setUpiId] = useState('devotee@okicici');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (user) {
      apiFetch<{ addresses: Address[] }>('/api/addresses')
        .then((res) => {
          setSavedAddresses(res.addresses);
          const def = res.addresses.find((a) => a.is_default) || res.addresses[0];
          if (def) {
            setAddress({
              full_name: def.full_name,
              phone: def.phone,
              line1: def.line1,
              line2: def.line2 || '',
              city: def.city,
              state: def.state,
              pincode: def.pincode,
            });
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const deliveryFee =
    deliveryOption === 'Express Sacred Dispatch' ? 99 : subtotal >= 499 ? 0 : 49;
  const finalTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#5B1A1A] mb-3">No Items Ready for Checkout</h1>
        <Link to="/shop" className="px-6 py-3 rounded-xl bg-[#5B1A1A] text-white text-sm font-semibold">
          Browse Pooja Samagri
        </Link>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-[#C89B3C]/30 p-8 text-center shadow-lg">
          <Lock className="w-10 h-10 text-[#5B1A1A] mx-auto mb-3" />
          <h1 className="font-display text-2xl font-bold text-[#5B1A1A] mb-2">
            Sign In to Complete Checkout
          </h1>
          <p className="text-sm text-[#6E5A4F] mb-6">
            Your cart items are preserved safely. Sign in or create an account in seconds to receive your order tracking ID.
          </p>
          <button
            onClick={() => navigate('/auth', { state: { from: '/checkout' } })}
            className="w-full py-3.5 rounded-xl bg-[#5B1A1A] text-white text-sm font-bold hover:bg-[#3F1010] cursor-pointer"
          >
            Sign In / Create Account
          </button>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    if (
      !address.full_name.trim() ||
      !address.phone.trim() ||
      !address.line1.trim() ||
      !address.city.trim() ||
      !address.state.trim() ||
      !/^\d{6}$/.test(address.pincode.trim())
    ) {
      showToast('Please enter complete shipping details with a valid 6-digit pincode.', 'error');
      setStep(1);
      return;
    }

    if (paymentMethod === 'UPI / Razorpay' && !upiId.includes('@')) {
      showToast('Please enter a valid UPI ID (e.g. name@okaxis) to authorize payment.', 'error');
      return;
    }

    setPlacing(true);
    try {
      const res = await apiFetch<{ order: Order }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          items: cart.map((i) => ({
            productId: i.productId,
            variantLabel: i.variantLabel,
            quantity: i.quantity,
          })),
          shippingAddress: address,
          deliveryOption,
          paymentMethod,
          couponCode: appliedCoupon?.code || '',
        }),
      });
      await clearCart();
      showToast(`Order ${res.order.order_number} confirmed!`);
      navigate(`/order-confirmation/${res.order.order_number}`, { state: { order: res.order } });
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-[#5B1A1A] mb-6">Sacred Checkout</h1>

      {/* Progress Steps */}
      <div className="grid grid-cols-3 gap-3 mb-8 max-w-2xl">
        {[
          { num: 1, label: 'Shipping Address', icon: MapPin },
          { num: 2, label: 'Delivery Option', icon: Truck },
          { num: 3, label: 'Payment', icon: CreditCard },
        ].map((s) => (
          <button
            key={s.num}
            onClick={() => setStep(s.num as 1 | 2 | 3)}
            className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              step === s.num
                ? 'bg-[#5B1A1A] text-white border-[#5B1A1A]'
                : step > s.num
                ? 'bg-[#F4ECE0] text-[#5B1A1A] border-[#C89B3C]/40'
                : 'bg-white text-[#6E5A4F] border-[#C89B3C]/20'
            }`}
          >
            <s.icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{s.num}. {s.label}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Steps */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Address */}
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6 space-y-5 shadow-xs">
              <h2 className="font-display text-xl font-bold text-[#5B1A1A]">1. Shipping Destination</h2>

              {savedAddresses.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#6E5A4F] mb-2">Choose Saved Address:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {savedAddresses.map((sa) => (
                      <button
                        key={sa.id}
                        type="button"
                        onClick={() =>
                          setAddress({
                            full_name: sa.full_name,
                            phone: sa.phone,
                            line1: sa.line1,
                            line2: sa.line2 || '',
                            city: sa.city,
                            state: sa.state,
                            pincode: sa.pincode,
                          })
                        }
                        className={`p-3.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                          address.line1 === sa.line1
                            ? 'border-[#5B1A1A] bg-[#FDF8F0]'
                            : 'border-[#C89B3C]/25 hover:border-[#C89B3C]'
                        }`}
                      >
                        <span className="inline-block px-2 py-0.5 rounded bg-[#5B1A1A] text-white text-[10px] font-bold mb-1">
                          {sa.label}
                        </span>
                        <p className="font-bold text-[#2A1810]">{sa.full_name}</p>
                        <p className="text-[#6E5A4F]">{sa.line1}, {sa.city} - {sa.pincode}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-[#2A1810] block mb-1">Recipient Name</label>
                  <input
                    type="text"
                    value={address.full_name}
                    onChange={(e) => setAddress({ ...address, full_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#2A1810] block mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#2A1810] block mb-1">House / Flat / Street Address</label>
                  <input
                    type="text"
                    value={address.line1}
                    onChange={(e) => setAddress({ ...address, line1: e.target.value })}
                    placeholder="Flat 402, Shanti Niketan Residency"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-[#2A1810] block mb-1">Landmark / Locality (Optional)</label>
                  <input
                    type="text"
                    value={address.line2}
                    onChange={(e) => setAddress({ ...address, line2: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#2A1810] block mb-1">City</label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#2A1810] block mb-1">State</label>
                    <input
                      type="text"
                      value={address.state}
                      onChange={(e) => setAddress({ ...address, state: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-[#2A1810] block mb-1">Pincode</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={address.pincode}
                      onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                      placeholder="411001"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#3F1010] cursor-pointer"
                >
                  <span>Continue to Delivery</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Delivery Option */}
          {step === 2 && (
            <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6 space-y-5 shadow-xs">
              <h2 className="font-display text-xl font-bold text-[#5B1A1A]">2. Select Sacred Dispatch Speed</h2>

              <div className="space-y-3">
                {[
                  {
                    id: 'Standard' as const,
                    title: 'Standard Insured Courier (3–5 Business Days)',
                    desc: 'Carefully cushioned in eco-friendly butter paper and corrugated outer shield.',
                    fee: subtotal >= 499 ? 'Complimentary' : '₹49',
                  },
                  {
                    id: 'Express Sacred Dispatch' as const,
                    title: 'Express Sacred Air Dispatch (1–2 Business Days)',
                    desc: 'Priority temple-hub dispatch for urgent festivals, Kathas, and Griha Pravesh dates.',
                    fee: '₹99',
                  },
                ].map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-start justify-between gap-4 p-4 rounded-xl border cursor-pointer transition-colors ${
                      deliveryOption === opt.id
                        ? 'border-[#5B1A1A] bg-[#FDF8F0]'
                        : 'border-[#C89B3C]/25 hover:border-[#C89B3C]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="delivery"
                        checked={deliveryOption === opt.id}
                        onChange={() => setDeliveryOption(opt.id)}
                        className="mt-1 accent-[#5B1A1A]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#2A1810]">{opt.title}</p>
                        <p className="text-xs text-[#6E5A4F] mt-0.5">{opt.desc}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#5B1A1A] shrink-0">{opt.fee}</span>
                  </label>
                ))}
              </div>

              <div className="flex justify-between">
                <button
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl border border-[#C89B3C]/40 text-xs font-semibold text-[#5B1A1A]"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold flex items-center gap-2 hover:bg-[#3F1010] cursor-pointer"
                >
                  <span>Continue to Payment</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6 space-y-5 shadow-xs">
              <h2 className="font-display text-xl font-bold text-[#5B1A1A]">3. Payment Method</h2>

              <div className="space-y-3">
                <label
                  className={`block p-4 rounded-xl border cursor-pointer ${
                    paymentMethod === 'UPI / Razorpay'
                      ? 'border-[#5B1A1A] bg-[#FDF8F0]'
                      : 'border-[#C89B3C]/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'UPI / Razorpay'}
                        onChange={() => setPaymentMethod('UPI / Razorpay')}
                        className="accent-[#5B1A1A]"
                      />
                      <div>
                        <p className="text-sm font-bold text-[#2A1810]">UPI / Razorpay Test Mode (GPay, PhonePe, Paytm)</p>
                        <p className="text-xs text-[#6E5A4F]">Instant verified checkout via UPI ID or Scan QR</p>
                      </div>
                    </div>
                    <QrCode className="w-5 h-5 text-[#5B1A1A]" />
                  </div>

                  {paymentMethod === 'UPI / Razorpay' && (
                    <div className="mt-4 pt-4 border-t border-[#C89B3C]/20 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                      <div className="sm:col-span-4 bg-white p-3 rounded-xl border border-[#C89B3C]/30 flex flex-col items-center">
                        <div className="w-24 h-24 rounded-lg bg-[#FDF8F0] border border-[#5B1A1A]/20 flex items-center justify-center">
                          <QrCode className="w-16 h-16 text-[#5B1A1A]" />
                        </div>
                        <span className="text-[10px] font-semibold text-[#6E5A4F] mt-1.5">
                          Razorpay Test QR
                        </span>
                      </div>
                      <div className="sm:col-span-8 space-y-2">
                        <label className="text-xs font-semibold text-[#2A1810] block">
                          Enter UPI ID (Test Mode Simulation)
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="yourname@okhdfcbank"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#C89B3C]/40 text-sm"
                        />
                        <p className="text-[11px] text-emerald-700 flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>256-bit encrypted test gateway — no real money charged</span>
                        </p>
                      </div>
                    </div>
                  )}
                </label>

                <label
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer ${
                    paymentMethod === 'Cash on Delivery'
                      ? 'border-[#5B1A1A] bg-[#FDF8F0]'
                      : 'border-[#C89B3C]/25'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === 'Cash on Delivery'}
                      onChange={() => setPaymentMethod('Cash on Delivery')}
                      className="accent-[#5B1A1A]"
                    />
                    <div>
                      <p className="text-sm font-bold text-[#2A1810]">Cash on Delivery (Pay via Cash or UPI at Door)</p>
                      <p className="text-xs text-[#6E5A4F]">Available across 19,000+ serviceable Indian pincodes</p>
                    </div>
                  </div>
                </label>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl border border-[#C89B3C]/40 text-xs font-semibold text-[#5B1A1A]"
                >
                  Back
                </button>
                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="px-8 py-3.5 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] text-white text-sm font-bold flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{placing ? 'Confirming Order...' : `Confirm & Pay ${formatINR(finalTotal)}`}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-2xl border border-[#C89B3C]/30 p-6 space-y-4 sticky top-32">
            <h3 className="font-display text-lg font-bold text-[#5B1A1A]">Order Review</h3>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 text-xs">
                  <img src={resolveImageUrl(item.image)} alt={item.title} onError={handleImageError} className="w-12 h-12 rounded-lg object-cover bg-[#F7EFE3]" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[#2A1810] truncate">{item.title}</p>
                    <p className="text-[#6E5A4F]">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#5B1A1A]">{formatINR(item.unitPrice * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs border-t border-[#C89B3C]/20 pt-3">
              <div className="flex justify-between text-[#6E5A4F]">
                <span>Items Subtotal</span>
                <span className="font-semibold text-[#2A1810]">{formatINR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span>-{formatINR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E5A4F]">
                <span>Shipping ({deliveryOption})</span>
                <span className="font-semibold text-[#2A1810]">
                  {deliveryFee === 0 ? 'Complimentary' : formatINR(deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#5B1A1A] border-t border-[#C89B3C]/25 pt-2.5">
                <span>Grand Total</span>
                <span>{formatINR(finalTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
