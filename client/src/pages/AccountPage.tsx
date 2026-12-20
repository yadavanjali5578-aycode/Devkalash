import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Package, MapPin, User as UserIcon, Plus, Trash2, CheckCircle2, Truck, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiFetch, formatINR, handleImageError, resolveImageUrl } from '../lib/api';
import { Address, Order, OrderStatus } from '../types';

const STATUS_STEPS: OrderStatus[] = ['Confirmed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export const AccountPage: React.FC = () => {
  const { user, loading: authLoading, refreshUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'orders' | 'addresses' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    full_name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    label: 'Home',
    is_default: true,
  });

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth', { state: { from: '/account' } });
    }
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || '');
      apiFetch<{ orders: Order[] }>('/api/orders').then((res) => {
        setOrders(res.orders);
        if (res.orders.length > 0) setSelectedOrder(res.orders[0]);
      });
      apiFetch<{ addresses: Address[] }>('/api/addresses').then((res) => setAddresses(res.addresses));
    }
  }, [user, authLoading, navigate]);

  if (authLoading || !user) {
    return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-[#6E5A4F]">Loading account...</div>;
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ name: profileName, phone: profilePhone }),
      });
      await refreshUser();
      showToast('Profile details updated.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiFetch<{ address: Address }>('/api/addresses', {
        method: 'POST',
        body: JSON.stringify(newAddr),
      });
      setAddresses((prev) => [res.address, ...prev]);
      setShowAddrForm(false);
      setNewAddr({
        full_name: '',
        phone: '',
        line1: '',
        line2: '',
        city: '',
        state: '',
        pincode: '',
        label: 'Home',
        is_default: false,
      });
      showToast('Saved new address.');
    } catch (err) {
      showToast((err as Error).message, 'error');
    }
  };

  const handleDeleteAddress = async (id: number) => {
    await apiFetch(`/api/addresses/${id}`, { method: 'DELETE' });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    showToast('Address deleted.', 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Banner */}
      <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D96B27]">
            Devotee Account
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#5B1A1A]">
            Namaste, {user.name}
          </h1>
          <p className="text-xs text-[#6E5A4F] mt-0.5">{user.email}</p>
        </div>
        <div className="flex items-center gap-3">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 rounded-xl bg-[#D96B27] text-white text-xs font-bold hover:bg-[#5B1A1A] transition-colors"
            >
              Open Admin Console
            </Link>
          )}
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="px-4 py-2 rounded-xl border border-[#C89B3C]/40 text-xs font-semibold text-[#5B1A1A] hover:bg-[#F4ECE0] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {[
          { id: 'orders', label: `Order History (${orders.length})`, icon: Package },
          { id: 'addresses', label: `Saved Addresses (${addresses.length})`, icon: MapPin },
          { id: 'profile', label: 'Profile Settings', icon: UserIcon },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
              tab === t.id
                ? 'bg-[#5B1A1A] text-white'
                : 'bg-white border border-[#C89B3C]/30 text-[#2A1810] hover:bg-[#F4ECE0]'
            }`}
          >
            <t.icon className="w-4 h-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-[#C89B3C]/25 text-center">
                <p className="text-sm text-[#6E5A4F] mb-4">You have not placed any orders yet.</p>
                <Link to="/shop" className="px-5 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold">
                  Explore Offerings
                </Link>
              </div>
            ) : (
              orders.map((ord) => (
                <button
                  key={ord.id}
                  onClick={() => setSelectedOrder(ord)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedOrder?.id === ord.id
                      ? 'bg-white border-[#5B1A1A] shadow-md'
                      : 'bg-white/80 border-[#C89B3C]/25 hover:border-[#C89B3C]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-display text-sm font-bold text-[#5B1A1A]">#{ord.order_number}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#FDF8F0] border border-[#C89B3C]/40 text-[11px] font-bold text-[#D96B27]">
                      {ord.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#6E5A4F]">
                    <span>{ord.created_at.slice(0, 10)} · {ord.items.length} items</span>
                    <span className="font-bold text-[#2A1810]">{formatINR(ord.total_amount)}</span>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7">
            {selectedOrder && (
              <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6 space-y-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C89B3C]/20">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#5B1A1A]">
                      Order #{selectedOrder.order_number}
                    </h2>
                    <p className="text-xs text-[#6E5A4F] mt-0.5">
                      Placed on {selectedOrder.created_at.slice(0, 10)} · {selectedOrder.payment_method}
                    </p>
                  </div>
                  <Link
                    to={`/order-confirmation/${selectedOrder.order_number}`}
                    className="px-4 py-2 rounded-xl border border-[#5B1A1A] text-[#5B1A1A] text-xs font-bold hover:bg-[#F4ECE0]"
                  >
                    Printable Invoice
                  </Link>
                </div>

                {/* Live 5-Stage Status Tracker */}
                {selectedOrder.status !== 'Cancelled' ? (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#6E5A4F] mb-3">
                      Shipment Progress
                    </h3>
                    <div className="grid grid-cols-5 gap-2">
                      {STATUS_STEPS.map((st, idx) => {
                        const currentIdx = STATUS_STEPS.indexOf(selectedOrder.status);
                        const active = idx <= currentIdx;
                        return (
                          <div key={st} className="text-center">
                            <div
                              className={`h-2 rounded-full mb-2 ${
                                active ? 'bg-[#5B1A1A]' : 'bg-[#EFE6D8]'
                              }`}
                            />
                            <div className="flex justify-center mb-1">
                              {active ? (
                                <CheckCircle2 className="w-4 h-4 text-[#5B1A1A]" />
                              ) : (
                                <Clock className="w-4 h-4 text-[#6E5A4F]/40" />
                              )}
                            </div>
                            <span
                              className={`text-[10px] sm:text-[11px] block leading-tight ${
                                active ? 'font-bold text-[#5B1A1A]' : 'text-[#6E5A4F]'
                              }`}
                            >
                              {st}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="mt-4 text-xs text-[#2A1810] bg-[#FDF8F0] px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/25 flex items-center gap-2">
                      <Truck className="w-4 h-4 text-[#D96B27] shrink-0" />
                      <span>{selectedOrder.tracking_note}</span>
                    </p>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-red-50 text-red-800 text-xs font-semibold">
                    This order was cancelled.
                  </div>
                )}

                {/* Items */}
                <div className="space-y-2.5">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FDF8F0]/60 border border-[#C89B3C]/15 text-xs"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img src={resolveImageUrl(item.product_image)} alt={item.product_title} onError={handleImageError} className="w-11 h-11 rounded-lg object-cover" />
                        <div className="min-w-0">
                          <p className="font-bold text-[#2A1810] truncate">{item.product_title}</p>
                          <p className="text-[#6E5A4F]">
                            {item.variant_label} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-bold text-[#5B1A1A]">{formatINR(item.line_total)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-3 border-t border-[#C89B3C]/20 text-sm font-bold text-[#5B1A1A]">
                  <span>Total Paid</span>
                  <span className="text-lg">{formatINR(selectedOrder.total_amount)}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Addresses Tab */}
      {tab === 'addresses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-xl font-bold text-[#5B1A1A]">Saved Delivery Addresses</h2>
            <button
              onClick={() => setShowAddrForm((v) => !v)}
              className="px-4 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Address</span>
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={handleAddAddress}
              className="bg-white rounded-2xl border border-[#C89B3C]/30 p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <input
                type="text"
                required
                placeholder="Label (Home, Parents, Mandir)"
                value={newAddr.label}
                onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newAddr.full_name}
                onChange={(e) => setNewAddr({ ...newAddr, full_name: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Address Line 1"
                value={newAddr.line1}
                onChange={(e) => setNewAddr({ ...newAddr, line1: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
              />
              <input
                type="text"
                placeholder="Locality / Landmark"
                value={newAddr.line2}
                onChange={(e) => setNewAddr({ ...newAddr, line2: e.target.value })}
                className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  placeholder="City"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="State"
                  value={newAddr.state}
                  onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                />
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="Pincode"
                  value={newAddr.pincode}
                  onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                  className="px-3 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddrForm(false)}
                  className="px-4 py-2 rounded-xl border border-[#C89B3C]/35 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold">
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {addresses.map((addr) => (
              <div key={addr.id} className="bg-white rounded-2xl border border-[#C89B3C]/25 p-5 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FDF8F0] border border-[#C89B3C]/40 text-[11px] font-bold text-[#5B1A1A]">
                    {addr.label}
                  </span>
                  <button
                    onClick={() => handleDeleteAddress(addr.id)}
                    aria-label="Delete address"
                    className="text-[#6E5A4F] hover:text-[#5B1A1A] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm font-bold text-[#2A1810]">{addr.full_name}</p>
                <p className="text-xs text-[#6E5A4F] mt-1">{addr.line1}</p>
                {addr.line2 && <p className="text-xs text-[#6E5A4F]">{addr.line2}</p>}
                <p className="text-xs text-[#6E5A4F]">
                  {addr.city}, {addr.state} — {addr.pincode}
                </p>
                <p className="text-xs font-medium text-[#2A1810] mt-2">{addr.phone}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Profile Tab */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-lg bg-white rounded-2xl border border-[#C89B3C]/25 p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-bold text-[#5B1A1A]">Account Information</h2>
          <div>
            <label className="text-xs font-semibold text-[#2A1810] block mb-1">Full Name</label>
            <input
              type="text"
              required
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#2A1810] block mb-1">Email Address</label>
            <input
              type="email"
              disabled
              value={user.email}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/20 bg-[#FDF8F0] text-sm text-[#6E5A4F]"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#2A1810] block mb-1">Phone Number</label>
            <input
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold hover:bg-[#3F1010] cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      )}
    </div>
  );
};
