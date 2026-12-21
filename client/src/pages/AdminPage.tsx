import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  Package,
  ShoppingBag,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  Users,
  Tag,
  Check,
  X,
  Phone,
  Mail,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError, apiFetch, formatINR, handleImageError, resolveImageUrl } from '../lib/api';
import { Category, Coupon, Order, OrderStatus, Product } from '../types';

interface AdminStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  lowStockCount: number;
}

interface AdminCustomer {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: string;
  created_at: string;
  order_count: number;
  total_spent: number;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export const AdminPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'overview' | 'orders' | 'customers' | 'products' | 'coupons'>('overview');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [lowStock, setLowStock] = useState<Array<{ id: number; title: string; stock: number; price: number; category_name: string }>>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [customers, setCustomers] = useState<AdminCustomer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [prodSearch, setProdSearch] = useState('');
  const [prodCategoryFilter, setProdCategoryFilter] = useState('all');
  const [prodStockFilter, setProdStockFilter] = useState<'all' | 'in_stock' | 'out_of_stock' | 'low_stock'>('all');
  const [prodVisibleCount, setProdVisibleCount] = useState(30);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  // Add / Edit Product Modal State
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [prodForm, setProdForm] = useState({
    title: '',
    categoryId: 1,
    shortDescription: '',
    material: 'Brass',
    price: 599,
    mrp: 799,
    stock: 25,
    image: '/images/devkalash/festival-pooja-kit.jpg',
  });

  // New Coupon Form
  const [couponForm, setCouponForm] = useState({
    code: '',
    description: '',
    discount_type: 'percent' as 'percent' | 'flat',
    discount_value: 15,
    min_order_amount: 499,
  });

  const handleApiError = (err: unknown) => {
    if (err instanceof ApiError) {
      if (err.status === 403) {
        showToast('Access denied. Owner privileges required.', 'error');
        navigate('/shop', { replace: true });
        return;
      }
      if (err.status === 401) {
        navigate('/auth', { state: { from: '/admin' }, replace: true });
        return;
      }
    }
    showToast((err as Error).message, 'error');
  };

  const loadAll = async () => {
    const [statsRes, prodRes, catRes, ordRes, custRes, coupRes] = await Promise.all([
      apiFetch<{ stats: AdminStats; lowStockProducts: typeof lowStock }>('/api/admin/stats'),
      apiFetch<{ products: Product[] }>('/api/admin/products'),
      apiFetch<{ categories: Category[] }>('/api/categories'),
      apiFetch<{ orders: Order[] }>(`/api/admin/orders?status=${orderStatusFilter}`),
      apiFetch<{ customers: AdminCustomer[] }>('/api/admin/customers'),
      apiFetch<{ coupons: Coupon[] }>('/api/admin/coupons'),
    ]);
    setStats(statsRes.stats);
    setLowStock(statsRes.lowStockProducts);
    setProducts(prodRes.products);
    setCategories(catRes.categories);
    setOrders(ordRes.orders);
    setCustomers(custRes.customers);
    setCoupons(coupRes.coupons);
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/auth', { state: { from: '/admin' }, replace: true });
        return;
      }
      if (user.role !== 'admin') {
        showToast('Access restricted to DevKalash Store Owner.', 'error');
        navigate('/shop', { replace: true });
        return;
      }
      loadAll().catch(handleApiError);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading, orderStatusFilter]);

  if (authLoading || !user || user.role !== 'admin') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#6E5A4F]">
        Verifying owner credentials...
      </div>
    );
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await apiFetch(`/api/admin/products/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify({
            title: prodForm.title,
            categoryId: Number(prodForm.categoryId),
            shortDescription: prodForm.shortDescription,
            material: prodForm.material,
            price: Number(prodForm.price),
            mrp: Number(prodForm.mrp),
            stock: Number(prodForm.stock),
          }),
        });
        showToast('Product updated cleanly.');
      } else {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify({
            ...prodForm,
            categoryId: Number(prodForm.categoryId),
            price: Number(prodForm.price),
            mrp: Number(prodForm.mrp),
            stock: Number(prodForm.stock),
            images: [prodForm.image || '/images/devkalash/sacred-placeholder.jpg'],
          }),
        });
        showToast('New sacred offering added to catalog.');
      }
      setShowAddProduct(false);
      setEditingId(null);
      await loadAll();
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleEditClick = (p: Product) => {
    setEditingId(p.id);
    setProdForm({
      title: p.title,
      categoryId: p.categoryId,
      shortDescription: p.shortDescription,
      material: p.material,
      price: p.price,
      mrp: p.mrp,
      stock: p.stock,
      image: p.images[0] || '/images/devkalash/sacred-placeholder.jpg',
    });
    setShowAddProduct(true);
  };

  const handleToggleStock = async (p: Product) => {
    const nextStock = p.stock > 0 ? 0 : 25;
    try {
      await apiFetch(`/api/admin/products/${p.id}`, {
        method: 'PUT',
        body: JSON.stringify({ stock: nextStock }),
      });
      showToast(nextStock === 0 ? `"${p.title}" marked Out of Stock.` : `"${p.title}" marked In Stock (${nextStock}).`);
      await loadAll();
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    try {
      await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      setConfirmDeleteId(null);
      showToast('Product removed from catalog.', 'info');
      await loadAll();
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleOrderStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      showToast(`Order status updated to ${status}.`);
      await loadAll();
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify(couponForm),
      });
      setCouponForm({ code: '', description: '', discount_type: 'percent', discount_value: 15, min_order_amount: 499 });
      showToast('Coupon created.');
      await loadAll();
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleToggleCoupon = async (id: number) => {
    try {
      await apiFetch(`/api/admin/coupons/${id}/toggle`, { method: 'PUT' });
      await loadAll();
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#D96B27]">
            DevKalash Owner Console · {user.email}
          </span>
          <h1 className="font-display text-3xl font-bold text-[#5B1A1A]">
            Store Dashboard — {user.name}
          </h1>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setProdForm({
              title: '',
              categoryId: categories[0]?.id || 1,
              shortDescription: '',
              material: 'Brass',
              price: 599,
              mrp: 799,
              stock: 25,
              image: '/images/devkalash/festival-pooja-kit.jpg',
            });
            setShowAddProduct(true);
            setTab('products');
          }}
          className="px-5 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold inline-flex items-center gap-2 hover:bg-[#3F1010] cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Overview Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-5 shadow-xs">
            <div className="flex items-center justify-between text-[#6E5A4F] text-xs font-semibold mb-2">
              <span>Total Orders</span>
              <Package className="w-4 h-4 text-[#D96B27]" />
            </div>
            <p className="font-display text-2xl font-bold text-[#2A1810]">{stats.totalOrders}</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-5 shadow-xs">
            <div className="flex items-center justify-between text-[#6E5A4F] text-xs font-semibold mb-2">
              <span>Total Revenue (₹)</span>
              <IndianRupee className="w-4 h-4 text-[#5B1A1A]" />
            </div>
            <p className="font-display text-2xl font-bold text-[#5B1A1A]">{formatINR(stats.totalRevenue)}</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-5 shadow-xs">
            <div className="flex items-center justify-between text-[#6E5A4F] text-xs font-semibold mb-2">
              <span>Total Customers</span>
              <Users className="w-4 h-4 text-[#5B1A1A]" />
            </div>
            <p className="font-display text-2xl font-bold text-[#2A1810]">{stats.totalCustomers}</p>
          </div>
          <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-5 shadow-xs">
            <div className="flex items-center justify-between text-[#6E5A4F] text-xs font-semibold mb-2">
              <span>Total Products</span>
              <ShoppingBag className="w-4 h-4 text-[#5B1A1A]" />
            </div>
            <p className="font-display text-2xl font-bold text-[#2A1810]">{stats.totalProducts}</p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {[
          { id: 'overview', label: 'Overview & Alerts' },
          { id: 'orders', label: `Customer Orders (${orders.length})` },
          { id: 'customers', label: `Customers (${customers.length})` },
          { id: 'products', label: `Products & Inventory (${products.length})` },
          { id: 'coupons', label: `Coupons (${coupons.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as typeof tab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
              tab === t.id
                ? 'bg-[#5B1A1A] text-white'
                : 'bg-white border border-[#C89B3C]/30 text-[#2A1810] hover:bg-[#F4ECE0]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview Tab */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg font-bold text-[#5B1A1A]">Low Stock Alerts (&le; 15)</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-[11px] font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                {lowStock.length} items
              </span>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-xs text-[#6E5A4F]">All products are well stocked above 15 units.</p>
            ) : (
              <div className="divide-y divide-[#C89B3C]/15 max-h-80 overflow-y-auto">
                {lowStock.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-[#2A1810]">{item.title}</p>
                      <p className="text-[#6E5A4F]">{item.category_name}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full font-bold ${
                        item.stock === 0 ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.stock === 0 ? 'Out of Stock' : `${item.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-6">
            <h2 className="font-display text-lg font-bold text-[#5B1A1A] mb-4">Recent Customer Orders</h2>
            <div className="divide-y divide-[#C89B3C]/15">
              {orders.slice(0, 6).map((ord) => (
                <div key={ord.id} className="py-3 flex items-center justify-between text-xs">
                  <div>
                    <p className="font-bold text-[#5B1A1A]">#{ord.order_number}</p>
                    <p className="text-[#6E5A4F]">
                      {ord.customer_name} · {ord.items?.length || 0} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-[#2A1810]">{formatINR(ord.total_amount)}</p>
                    <p className="text-[#D96B27] font-semibold">{ord.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-[#6E5A4F]">Filter Status:</label>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs font-semibold"
            >
              <option value="all">All Orders</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-8 text-center text-xs text-[#6E5A4F]">
              No orders match the selected status filter.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white rounded-2xl border border-[#C89B3C]/25 p-5 shadow-xs space-y-4 text-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-[#C89B3C]/15">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-base font-bold text-[#5B1A1A]">#{ord.order_number}</span>
                        <span className="text-[#6E5A4F]">{ord.created_at.slice(0, 16)}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#FDF8F0] border border-[#C89B3C]/35 font-semibold text-[#2A1810]">
                          {ord.payment_method} ({ord.payment_status})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 mt-1.5 text-[#2A1810]">
                        <span className="font-semibold">{ord.customer_name || ord.shipping_address?.full_name}</span>
                        <span className="inline-flex items-center gap-1 text-[#6E5A4F]">
                          <Mail className="w-3.5 h-3.5 text-[#C89B3C]" />
                          {ord.customer_email}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[#6E5A4F]">
                          <Phone className="w-3.5 h-3.5 text-[#C89B3C]" />
                          {ord.shipping_address?.phone || ord.customer_phone || 'N/A'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right">
                        <span className="text-[10px] uppercase tracking-wider text-[#6E5A4F] block">Total Amount</span>
                        <span className="font-display text-lg font-bold text-[#5B1A1A]">
                          {formatINR(ord.total_amount)}
                        </span>
                      </div>
                      <select
                        value={ord.status}
                        aria-label={`Update status for order ${ord.order_number}`}
                        onChange={(e) => handleOrderStatusChange(ord.id, e.target.value as OrderStatus)}
                        className="px-3.5 py-2 rounded-xl border border-[#C89B3C]/45 bg-[#FDF8F0] font-bold text-[#5B1A1A] cursor-pointer"
                      >
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Order Items */}
                    <div className="lg:col-span-7 space-y-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5A4F] block">
                        Ordered Items ({ord.items?.length || 0})
                      </span>
                      <div className="divide-y divide-[#C89B3C]/10 border border-[#C89B3C]/20 rounded-xl overflow-hidden bg-[#FDF8F0]/40">
                        {(ord.items || []).map((item) => (
                          <div key={item.id} className="flex items-center justify-between gap-3 px-3 py-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={resolveImageUrl(item.product_image)}
                                alt={item.product_title}
                                onError={handleImageError}
                                className="w-9 h-9 rounded-lg object-contain bg-white border border-[#C89B3C]/20 p-0.5 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-semibold text-[#2A1810] truncate">{item.product_title}</p>
                                <p className="text-[11px] text-[#6E5A4F]">
                                  {item.variant_label} · Qty {item.quantity} × {formatINR(item.unit_price)}
                                </p>
                              </div>
                            </div>
                            <span className="font-bold text-[#5B1A1A] shrink-0">{formatINR(item.line_total)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="lg:col-span-5 bg-[#FDF8F0] rounded-xl border border-[#C89B3C]/20 p-3.5 space-y-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6E5A4F] flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#D96B27]" />
                        Shipping Address
                      </span>
                      <p className="font-bold text-[#2A1810]">{ord.shipping_address?.full_name}</p>
                      <p className="text-[#4A362B]">{ord.shipping_address?.line1}</p>
                      {ord.shipping_address?.line2 && (
                        <p className="text-[#4A362B]">{ord.shipping_address.line2}</p>
                      )}
                      <p className="text-[#4A362B]">
                        {ord.shipping_address?.city}, {ord.shipping_address?.state} — {ord.shipping_address?.pincode}
                      </p>
                      <p className="text-[#6E5A4F] pt-1">Phone: {ord.shipping_address?.phone}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Customers Directory Tab */}
      {tab === 'customers' && (
        <div className="bg-white rounded-2xl border border-[#C89B3C]/25 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FDF8F0] border-b border-[#C89B3C]/25 text-[#5B1A1A] uppercase">
              <tr>
                <th className="py-3.5 px-4">Customer Name</th>
                <th className="py-3.5 px-4">Email & Phone</th>
                <th className="py-3.5 px-4">Joined</th>
                <th className="py-3.5 px-4">Orders</th>
                <th className="py-3.5 px-4">Total Spend</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#C89B3C]/15">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-[#FDF8F0]/40">
                  <td className="py-3 px-4 font-bold text-[#2A1810]">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#C89B3C]" />
                      <span>{c.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-[#6E5A4F]">
                    <div>{c.email}</div>
                    {c.phone && <div className="text-[11px]">{c.phone}</div>}
                  </td>
                  <td className="py-3 px-4 text-[#6E5A4F]">{c.created_at.slice(0, 10)}</td>
                  <td className="py-3 px-4 font-bold">{c.order_count}</td>
                  <td className="py-3 px-4 font-bold text-[#5B1A1A]">{formatINR(c.total_spent)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Products & Inventory Tab */}
      {tab === 'products' && (() => {
        const filteredProducts = products.filter((p) => {
          const matchCat = prodCategoryFilter === 'all' || String(p.categoryId) === prodCategoryFilter;
          const matchStock =
            prodStockFilter === 'all'
              ? true
              : prodStockFilter === 'in_stock'
              ? p.stock > 0
              : prodStockFilter === 'out_of_stock'
              ? p.stock === 0
              : p.stock <= 15;
          const term = prodSearch.trim().toLowerCase();
          const matchSearch =
            !term ||
            p.title.toLowerCase().includes(term) ||
            (p.sku || '').toLowerCase().includes(term) ||
            p.categoryName.toLowerCase().includes(term) ||
            p.material.toLowerCase().includes(term);
          return matchCat && matchStock && matchSearch;
        });
        const visibleProducts = filteredProducts.slice(0, prodVisibleCount);

        return (
          <div className="space-y-6">
            {showAddProduct && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white rounded-2xl border border-[#C89B3C]/40 p-6 shadow-md space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold text-[#5B1A1A]">
                    {editingId ? 'Edit Sacred Product' : 'Add New Sacred Product'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className="p-1.5 rounded-full hover:bg-[#F4ECE0] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <input
                    type="text"
                    required
                    placeholder="Product Title"
                    value={prodForm.title}
                    onChange={(e) => setProdForm({ ...prodForm, title: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                  <select
                    value={prodForm.categoryId}
                    onChange={(e) => setProdForm({ ...prodForm, categoryId: Number(e.target.value) })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="Material (Brass, Copper, Marble...)"
                    value={prodForm.material}
                    onChange={(e) => setProdForm({ ...prodForm, material: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="Selling Price (INR)"
                    value={prodForm.price}
                    onChange={(e) => setProdForm({ ...prodForm, price: Number(e.target.value) })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                  <input
                    type="number"
                    required
                    placeholder="MRP (INR)"
                    value={prodForm.mrp}
                    onChange={(e) => setProdForm({ ...prodForm, mrp: Number(e.target.value) })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    placeholder="Stock Qty"
                    value={prodForm.stock}
                    onChange={(e) => setProdForm({ ...prodForm, stock: Number(e.target.value) })}
                    className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Short Description"
                    value={prodForm.shortDescription}
                    onChange={(e) => setProdForm({ ...prodForm, shortDescription: e.target.value })}
                    className="sm:col-span-2 lg:col-span-3 px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddProduct(false)}
                    className="px-4 py-2 rounded-xl border border-[#C89B3C]/35 text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold cursor-pointer">
                    {editingId ? 'Save Changes' : 'Create Product'}
                  </button>
                </div>
              </form>
            )}

            {/* Search, Category & Stock Filters across 700 Products */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3 flex-1">
                <input
                  type="text"
                  value={prodSearch}
                  onChange={(e) => {
                    setProdSearch(e.target.value);
                    setProdVisibleCount(30);
                  }}
                  placeholder="Search by title, SKU, category, or material..."
                  className="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs focus:outline-none focus:border-[#5B1A1A]"
                />
                <select
                  value={prodCategoryFilter}
                  onChange={(e) => {
                    setProdCategoryFilter(e.target.value);
                    setProdVisibleCount(30);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs font-semibold"
                >
                  <option value="all">All {categories.length} Categories ({products.length})</option>
                  {categories.map((c) => (
                    <option key={c.id} value={String(c.id)}>
                      {c.name} ({c.product_count})
                    </option>
                  ))}
                </select>
                <select
                  value={prodStockFilter}
                  onChange={(e) => {
                    setProdStockFilter(e.target.value as typeof prodStockFilter);
                    setProdVisibleCount(30);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#C89B3C]/35 text-xs font-semibold"
                >
                  <option value="all">All Stock Status</option>
                  <option value="in_stock">In Stock</option>
                  <option value="out_of_stock">Out of Stock</option>
                  <option value="low_stock">Low Stock (&le; 15)</option>
                </select>
              </div>
              <span className="text-xs text-[#6E5A4F]">
                Showing <strong className="text-[#5B1A1A]">{visibleProducts.length}</strong> of{' '}
                <strong className="text-[#5B1A1A]">{filteredProducts.length}</strong>
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-[#C89B3C]/25 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FDF8F0] border-b border-[#C89B3C]/25 text-[#5B1A1A] uppercase">
                  <tr>
                    <th className="py-3.5 px-4">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Price / MRP</th>
                    <th className="py-3.5 px-4">Stock Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C89B3C]/15">
                  {visibleProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-[#FDF8F0]/50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={resolveImageUrl(p.images[0])}
                            alt={p.title}
                            onError={handleImageError}
                            className="w-10 h-10 rounded-lg object-contain bg-white border border-[#C89B3C]/20 p-0.5"
                          />
                          <div>
                            <span className="font-bold text-[#2A1810] max-w-xs truncate block">{p.title}</span>
                            {p.sku && <span className="text-[10px] text-[#6E5A4F]">{p.sku}</span>}
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#6E5A4F]">{p.categoryName}</td>
                      <td className="py-3 px-4 font-bold text-[#5B1A1A]">
                        {formatINR(p.price)}{' '}
                        <span className="text-[#6E5A4F] font-normal line-through">{formatINR(p.mrp)}</span>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          type="button"
                          onClick={() => handleToggleStock(p)}
                          title="Click to toggle In Stock / Out of Stock"
                          className={`px-2.5 py-1 rounded-full font-bold cursor-pointer transition-colors ${
                            p.stock === 0
                              ? 'bg-red-100 text-red-800 hover:bg-red-200'
                              : p.stock <= 15
                              ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                              : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                          }`}
                        >
                          {p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <button
                          type="button"
                          onClick={() => handleEditClick(p)}
                          className="p-1.5 rounded-lg border border-[#C89B3C]/35 text-[#5B1A1A] hover:bg-[#F4ECE0] cursor-pointer"
                          aria-label="Edit product"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {confirmDeleteId === p.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id)}
                            className="px-2 py-1 rounded-lg bg-red-700 text-white text-[10px] font-bold hover:bg-red-800 cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="p-1.5 rounded-lg border border-[#C89B3C]/35 text-red-700 hover:bg-red-50 cursor-pointer"
                            aria-label="Delete product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {visibleProducts.length < filteredProducts.length && (
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => setProdVisibleCount((c) => c + 50)}
                  className="px-6 py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold hover:bg-[#3F1010] cursor-pointer"
                >
                  Load More Products ({filteredProducts.length - visibleProducts.length} remaining)
                </button>
                <button
                  onClick={() => setProdVisibleCount(filteredProducts.length)}
                  className="px-5 py-2.5 rounded-xl border border-[#C89B3C]/45 bg-[#FDF8F0] text-[#5B1A1A] text-xs font-bold hover:bg-[#EFE4D4] cursor-pointer"
                >
                  Show All ({filteredProducts.length})
                </button>
              </div>
            )}
          </div>
        );
      })()}

      {/* Coupons Tab */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C89B3C]/25 p-6">
            <h2 className="font-display text-lg font-bold text-[#5B1A1A] mb-4">Create Festive Coupon</h2>
            <form onSubmit={handleAddCoupon} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Code (e.g. NAVRATRI15)"
                value={couponForm.code}
                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm uppercase"
              />
              <input
                type="text"
                required
                placeholder="Description"
                value={couponForm.description}
                onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={couponForm.discount_type}
                  onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value as 'percent' | 'flat' })}
                  className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                >
                  <option value="percent">Percent (%)</option>
                  <option value="flat">Flat (₹)</option>
                </select>
                <input
                  type="number"
                  required
                  value={couponForm.discount_value}
                  onChange={(e) => setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })}
                  className="px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
                />
              </div>
              <input
                type="number"
                placeholder="Min Order Amount (₹)"
                value={couponForm.min_order_amount}
                onChange={(e) => setCouponForm({ ...couponForm, min_order_amount: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm"
              />
              <button type="submit" className="w-full py-2.5 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold cursor-pointer">
                Add Coupon
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {coupons.map((cp) => (
              <div
                key={cp.id}
                className="bg-white rounded-2xl border border-[#C89B3C]/25 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#D96B27]" />
                    <span className="font-display font-bold text-sm text-[#5B1A1A]">{cp.code}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        cp.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {cp.is_active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E5A4F] mt-1">{cp.description}</p>
                  <p className="text-[11px] text-[#2A1810] mt-0.5">
                    Value: {cp.discount_type === 'percent' ? `${cp.discount_value}%` : formatINR(cp.discount_value)} · Min order:{' '}
                    {formatINR(cp.min_order_amount)}
                  </p>
                </div>
                <button
                  onClick={() => handleToggleCoupon(cp.id)}
                  className="px-3.5 py-1.5 rounded-xl border border-[#C89B3C]/40 text-xs font-bold text-[#5B1A1A] hover:bg-[#F4ECE0] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{cp.is_active ? 'Pause' : 'Activate'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
