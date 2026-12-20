import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Printer, ArrowRight, PackageCheck } from 'lucide-react';
import { apiFetch, formatINR, handleImageError, resolveImageUrl } from '../lib/api';
import { Order } from '../types';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const stateOrder = (location.state as { order?: Order } | null)?.order;
  const [order, setOrder] = useState<Order | null>(stateOrder || null);
  const [loading, setLoading] = useState(!stateOrder);

  useEffect(() => {
    if (!order && orderNumber) {
      apiFetch<{ order: Order }>(`/api/orders/${orderNumber}`)
        .then((res) => setOrder(res.order))
        .catch(() => setOrder(null))
        .finally(() => setLoading(false));
    }
  }, [order, orderNumber]);

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-[#6E5A4F]">Loading receipt...</div>;
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-[#5B1A1A] mb-3">Receipt Unavailable</h1>
        <Link to="/account" className="px-6 py-3 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold">
          View Orders in My Account
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-3xl border border-[#C89B3C]/35 shadow-lg overflow-hidden">
        {/* Confirmation Banner */}
        <div className="bg-[#5B1A1A] text-white px-8 py-8 text-center">
          <CheckCircle2 className="w-12 h-12 text-[#E8D5A7] mx-auto mb-3" />
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E8D5A7]">
            Sacred Order Confirmed
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Order #{order.order_number}
          </h1>
          <p className="text-xs text-[#E8D5A7]/85 mt-2">
            {order.tracking_note}
          </p>
        </div>

        {/* Invoice Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#C89B3C]/20 text-xs">
            <div>
              <h2 className="font-bold uppercase tracking-wider text-[#6E5A4F] mb-1.5">Shipping To</h2>
              <p className="font-bold text-sm text-[#2A1810]">{order.shipping_address.full_name}</p>
              <p className="text-[#6E5A4F]">{order.shipping_address.line1}</p>
              {order.shipping_address.line2 && <p className="text-[#6E5A4F]">{order.shipping_address.line2}</p>}
              <p className="text-[#6E5A4F]">
                {order.shipping_address.city}, {order.shipping_address.state} — {order.shipping_address.pincode}
              </p>
              <p className="text-[#6E5A4F] mt-0.5">Phone: {order.shipping_address.phone}</p>
            </div>
            <div className="sm:text-right space-y-1">
              <h2 className="font-bold uppercase tracking-wider text-[#6E5A4F] mb-1.5">Order Metadata</h2>
              <p className="text-[#2A1810]">
                <strong>Date:</strong> {order.created_at.slice(0, 10)}
              </p>
              <p className="text-[#2A1810]">
                <strong>Dispatch:</strong> {order.delivery_option}
              </p>
              <p className="text-[#2A1810]">
                <strong>Payment:</strong> {order.payment_method} ({order.payment_status})
              </p>
              <p className="text-[#5B1A1A] font-bold">
                <strong>Status:</strong> {order.status}
              </p>
            </div>
          </div>

          {/* Itemized Table */}
          <div>
            <h2 className="font-display text-base font-bold text-[#5B1A1A] mb-3">Itemized Invoice</h2>
            <div className="divide-y divide-[#C89B3C]/15 border border-[#C89B3C]/20 rounded-xl overflow-hidden">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 p-3.5 text-xs bg-[#FDF8F0]/40">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={resolveImageUrl(item.product_image)}
                      alt={item.product_title}
                      onError={handleImageError}
                      className="w-12 h-12 rounded-lg object-cover bg-[#F7EFE3] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-[#2A1810] truncate">{item.product_title}</p>
                      <p className="text-[#6E5A4F]">
                        {item.variant_label} · Qty {item.quantity} × {formatINR(item.unit_price)}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-[#5B1A1A] shrink-0">{formatINR(item.line_total)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="bg-[#FDF8F0] rounded-2xl p-5 border border-[#C89B3C]/25 space-y-2 text-xs">
            <div className="flex justify-between text-[#6E5A4F]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#2A1810]">{formatINR(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Coupon Discount ({order.coupon_code})</span>
                <span>-{formatINR(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6E5A4F]">
              <span>Shipping Charges</span>
              <span className="font-semibold text-[#2A1810]">
                {order.shipping_fee === 0 ? 'Complimentary' : formatINR(order.shipping_fee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#5B1A1A] pt-2 border-t border-[#C89B3C]/25">
              <span>Total Amount</span>
              <span>{formatINR(order.total_amount)}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 no-print">
            <button
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-xl border border-[#5B1A1A] text-[#5B1A1A] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#F4ECE0] cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
            <div className="flex gap-3">
              <Link
                to="/account"
                className="px-5 py-2.5 rounded-xl bg-[#F4ECE0] text-[#5B1A1A] text-xs font-bold inline-flex items-center gap-2 hover:bg-[#E8D5A7]/60"
              >
                <PackageCheck className="w-4 h-4" />
                <span>Track Order</span>
              </Link>
              <Link
                to="/shop"
                className="px-5 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-[#3F1010]"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
