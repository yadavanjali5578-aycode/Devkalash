import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User as UserIcon,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  Package,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { apiFetch, dedupeProducts, formatINR, handleImageError, resolveImageUrl } from '../lib/api';

interface Suggestion {
  id: number;
  slug: string;
  title: string;
  price: number;
  mrp: number;
  image: string;
  categoryName: string;
}

const FALLBACK_NAV_CATEGORIES = [
  { label: 'All 700 Offerings', to: '/shop' },
  { label: '01. Daily Pooja, Tilak & Chandan', to: '/shop?category=01-daily-pooja-tilak-chandan' },
  { label: '02. Diya, Agarbatti & Fragrance', to: '/shop?category=02-diya-agarbatti-fragrance' },
  { label: '03. Pooja Bartan & Accessories', to: '/shop?category=03-pooja-bartan-accessories' },
  { label: '04. Home Mandir & Decoration', to: '/shop?category=04-home-mandir-decoration' },
  { label: '08. Hindu God & Goddess Idols', to: '/shop?category=08-hindu-god-goddess-idols' },
  { label: '11. Mala, Jaap & Spiritual Products', to: '/shop?category=11-mala-jaap-spiritual-products' },
  { label: '12. Havan & Yagya Samagri', to: '/shop?category=12-havan-yagya-samagri' },
  { label: '13. Festival & Special Pooja Kits', to: '/shop?category=13-festival-special-pooja-kits' },
  { label: '14. Hindu Granth & Religious Books', to: '/shop?category=14-hindu-granth-religious-books' },
  { label: '31. Regional Indian Pooja Samagri', to: '/shop?category=31-regional-indian-pooja-samagri' },
  { label: '33. Wedding & Griha Pravesh Supplies', to: '/shop?category=33-wedding-griha-pravesh-special-ritual-supplies' },
];

const PRIMARY_NAV_CATEGORIES = [
  { label: 'All Offerings', to: '/shop' },
  { label: 'Daily & Tilak', to: '/shop?category=01-daily-pooja-tilak-chandan' },
  { label: 'Diya & Agarbatti', to: '/shop?category=02-diya-agarbatti-fragrance' },
  { label: 'Pooja Bartan', to: '/shop?category=03-pooja-bartan-accessories' },
  { label: 'God Idols', to: '/shop?category=08-hindu-god-goddess-idols' },
  { label: 'Festival Kits', to: '/shop?category=13-festival-special-pooja-kits' },
];

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { cartCount, wishlist, setCartDrawerOpen } = useStore();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [navCategories, setNavCategories] = useState(FALLBACK_NAV_CATEGORIES);
  const [showDropdown, setShowDropdown] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const catMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    apiFetch<{ categories: Array<{ slug: string; name: string }> }>('/api/categories')
      .then((res) => {
        if (res.categories?.length) {
          setNavCategories([
            { label: 'All 700 Offerings', to: '/shop' },
            ...res.categories.map((c) => ({ label: c.name, to: `/shop?category=${c.slug}` })),
          ]);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setCategoriesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      apiFetch<{ suggestions: Suggestion[] }>(`/api/products/search-suggestions?q=${encodeURIComponent(q)}`)
        .then((res) => {
          setSuggestions(dedupeProducts(res.suggestions));
          setShowDropdown(true);
        })
        .catch(() => setSuggestions([]));
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 no-print">
      {/* Top Announcement Bar */}
      <div className="bg-[#5B1A1A] text-[#E8D5A7] text-[11px] sm:text-xs py-2 px-4 text-center tracking-wide border-b border-[#C89B3C]/30">
        <span className="font-medium">
          Complimentary Pan-India Sacred Delivery above ₹499
        </span>
        <span className="mx-2 text-[#C89B3C]">|</span>
        <span>
          Use Code <strong className="text-white tracking-wider">SHUBH10</strong> for 10% Off or{' '}
          <strong className="text-white tracking-wider">FESTIVE200</strong> on Orders ₹1,499+
        </span>
      </div>

      {/* Main Sticky Header */}
      <div className="bg-[#FDF8F0]/95 backdrop-blur-md border-b border-[#C89B3C]/25 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Mobile menu toggle + Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-lg text-[#5B1A1A] hover:bg-[#F4ECE0]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-full bg-[#5B1A1A] border border-[#C89B3C] flex items-center justify-center shadow-xs">
                <svg
                  viewBox="0 0 32 32"
                  className="w-5 h-5 text-[#E8D5A7]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M16 4c1.6 2.2 2.2 3.8 1.5 5.3a1.7 1.7 0 0 1-3 0C13.8 7.8 14.4 6.2 16 4Z" />
                  <path d="M10.5 11.5h11l-1.3 2.5h-8.4l-1.3-2.5Z" />
                  <path d="M11.8 14c-2.6 1.8-3.8 4.4-3.2 7.2.6 2.8 3.2 4.8 7.4 4.8s6.8-2 7.4-4.8c.6-2.8-.6-5.4-3.2-7.2" />
                  <path d="M11 26.5h10" />
                </svg>
              </div>
              <div>
                <span className="font-display text-xl sm:text-2xl font-bold tracking-[0.08em] text-[#5B1A1A] block leading-none">
                  DEVKALASH
                </span>
                <span className="text-[10px] tracking-[0.22em] uppercase text-[#6E5A4F] font-medium">
                  Sacred Heritage
                </span>
              </div>
            </Link>
          </div>

          {/* Mega Search Bar (Desktop) */}
          <div ref={searchRef} className="hidden md:block flex-1 max-w-lg xl:max-w-xl mx-2 relative">
            <form onSubmit={handleSearchSubmit} className="relative">
              <Search className="w-4 h-4 text-[#6E5A4F] absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onFocus={() => {
                  if (suggestions.length > 0) setShowDropdown(true);
                }}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search brass diyas, copper kalash, Bhimseni camphor, festival kits..."
                className="w-full pl-11 pr-24 py-2.5 rounded-full bg-white border border-[#C89B3C]/35 text-sm text-[#2A1810] placeholder:text-[#6E5A4F]/70 focus:outline-none focus:border-[#5B1A1A] focus:ring-2 focus:ring-[#C89B3C]/20"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-full bg-[#5B1A1A] text-[#FDF8F0] text-xs font-semibold hover:bg-[#3F1010] transition-colors"
              >
                Search
              </button>
            </form>

            {showDropdown && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-[#C89B3C]/30 overflow-hidden z-50">
                <div className="px-4 py-2 bg-[#FDF8F0] border-b border-[#C89B3C]/15 text-[11px] font-semibold uppercase tracking-wider text-[#6E5A4F]">
                  Matching Sacred Offerings
                </div>
                <div className="divide-y divide-[#C89B3C]/10 max-h-80 overflow-y-auto">
                  {suggestions.map((item) => (
                    <Link
                      key={item.id}
                      to={`/product/${item.slug}`}
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#FDF8F0] transition-colors"
                    >
                      <img
                        src={resolveImageUrl(item.image)}
                        alt={item.title}
                        onError={handleImageError}
                        className="w-11 h-11 rounded-lg object-contain bg-white border border-[#C89B3C]/20 p-0.5 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-[#2A1810] truncate">{item.title}</p>
                        <p className="text-[11px] text-[#6E5A4F]">{item.categoryName}</p>
                      </div>
                      <span className="text-sm font-bold text-[#5B1A1A] shrink-0">
                        {formatINR(item.price)}
                      </span>
                    </Link>
                  ))}
                </div>
                <Link
                  to={`/shop?q=${encodeURIComponent(query)}`}
                  onClick={() => setShowDropdown(false)}
                  className="block text-center py-2.5 bg-[#F4ECE0] text-xs font-semibold text-[#5B1A1A] hover:bg-[#E8D5A7]/50"
                >
                  View all results for "{query}"
                </Link>
              </div>
            )}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-2.5 rounded-full text-[#5B1A1A] hover:bg-[#F4ECE0] transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#D96B27] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open cart"
              className="relative p-2.5 rounded-full text-[#5B1A1A] hover:bg-[#F4ECE0] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#5B1A1A] text-[#FDF8F0] text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Profile / Auth */}
            <div ref={profileRef} className="relative">
              {user ? (
                <button
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border border-[#C89B3C]/40 bg-white hover:bg-[#F4ECE0] transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#5B1A1A] text-[#E8D5A7] text-xs font-bold flex items-center justify-center">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold text-[#2A1810] max-w-[90px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#6E5A4F]" />
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#5B1A1A] text-[#5B1A1A] hover:bg-[#5B1A1A] hover:text-white text-xs font-semibold transition-colors"
                >
                  <UserIcon className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </Link>
              )}

              {profileOpen && user && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#C89B3C]/30 py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#C89B3C]/15">
                    <p className="text-xs font-bold text-[#2A1810] truncate">{user.name}</p>
                    <p className="text-[11px] text-[#6E5A4F] truncate">{user.email}</p>
                  </div>
                  <Link
                    to="/account"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-[#2A1810] hover:bg-[#FDF8F0]"
                  >
                    <Package className="w-4 h-4 text-[#5B1A1A]" />
                    <span>My Account & Orders</span>
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-[#D96B27] hover:bg-[#FDF8F0]"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Studio Console</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-[#5B1A1A] hover:bg-[#FDF8F0] border-t border-[#C89B3C]/15 mt-1 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-[#6E5A4F] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search diyas, kalash, samagri..."
              className="w-full pl-10 pr-20 py-2 rounded-full bg-white border border-[#C89B3C]/35 text-xs text-[#2A1810] focus:outline-none focus:border-[#5B1A1A]"
            />
            <button
              type="submit"
              className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1 rounded-full bg-[#5B1A1A] text-white text-[11px] font-semibold"
            >
              Go
            </button>
          </form>
        </div>

        {/* Desktop Category Nav Strip */}
        <nav className="hidden lg:block bg-white/95 border-t border-[#C89B3C]/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center gap-7 py-2.5">
            <div ref={catMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setCategoriesOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5B1A1A] text-[#FDF8F0] hover:bg-[#3F1010] text-xs font-semibold tracking-wide transition-colors cursor-pointer"
              >
                <Menu className="w-3.5 h-3.5" />
                <span>All 33 Categories</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${categoriesOpen ? 'rotate-180' : ''}`} />
              </button>

              {categoriesOpen && (
                <div className="absolute left-0 mt-2.5 w-80 bg-white rounded-2xl shadow-2xl border border-[#C89B3C]/30 py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#C89B3C]/15 text-[11px] font-bold uppercase tracking-wider text-[#5B1A1A]">
                    Browse All 33 Departments
                  </div>
                  <div className="max-h-96 overflow-y-auto py-1">
                    {navCategories.map((item) => (
                      <Link
                        key={item.label}
                        to={item.to}
                        onClick={() => setCategoriesOpen(false)}
                        className="block px-4 py-2 text-xs font-semibold text-[#2A1810] hover:bg-[#FDF8F0] hover:text-[#5B1A1A] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6">
              {PRIMARY_NAV_CATEGORIES.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-xs font-semibold text-[#2A1810] hover:text-[#5B1A1A] whitespace-nowrap tracking-wide transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </nav>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#C89B3C]/20 px-4 py-4 space-y-1.5 shadow-lg max-h-[75vh] overflow-y-auto">
            {navCategories.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-lg text-sm font-medium text-[#2A1810] hover:bg-[#FDF8F0] hover:text-[#5B1A1A]"
              >
                {item.label}
              </Link>
            ))}
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 px-3 rounded-lg text-sm font-semibold text-[#D96B27] hover:bg-[#FDF8F0]"
              >
                Admin Studio Console
              </Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
