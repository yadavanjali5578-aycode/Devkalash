import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowRight } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';

export const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      showToast(res.message);
      setEmail('');
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#2A1810] text-[#E8D5A7]/85 border-t border-[#C89B3C]/30 mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div>
          <Link to="/" className="font-display text-2xl font-bold tracking-[0.1em] text-white block mb-3">
            DEVKALASH
          </Link>
          <p className="text-xs leading-relaxed text-[#E8D5A7]/75 mb-5">
            DevKalash preserves India's timeless temple traditions through temple-grade pooja samagri,
            Moradabad brass & copper craft, and priest-verified ceremony kits delivered respectfully to your doorstep.
          </p>
          <div className="space-y-2 text-xs text-[#E8D5A7]/80">
            <p className="flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-[#C89B3C] shrink-0" />
              <span>Kashi Heritage Hub, Varanasi & Pune</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-3.5 h-3.5 text-[#C89B3C] shrink-0" />
              <span>+91 1800 108 1008 (Mon–Sat, 9 AM–7 PM)</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#C89B3C] shrink-0" />
              <span>seva@devkalash.in</span>
            </p>
          </div>
        </div>

        {/* Categories */}
        <div>
          <h4 className="font-display text-sm font-semibold text-white tracking-wider uppercase mb-4">
            Sacred Collections
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link to="/shop?category=01-daily-pooja-tilak-chandan" className="hover:text-white transition-colors">Daily Pooja & Tilak</Link></li>
            <li><Link to="/shop?category=02-diya-agarbatti-fragrance" className="hover:text-white transition-colors">Diya, Agarbatti & Fragrance</Link></li>
            <li><Link to="/shop?category=03-pooja-bartan-accessories" className="hover:text-white transition-colors">Pooja Bartan & Metalware</Link></li>
            <li><Link to="/shop?category=08-hindu-god-goddess-idols" className="hover:text-white transition-colors">God & Goddess Idols</Link></li>
            <li><Link to="/shop?category=12-havan-yagya-samagri" className="hover:text-white transition-colors">Havan & Yagya Samagri</Link></li>
            <li><Link to="/shop?category=13-festival-special-pooja-kits" className="hover:text-white transition-colors">Festival & Special Pooja Kits</Link></li>
          </ul>
        </div>

        {/* Customer Care */}
        <div>
          <h4 className="font-display text-sm font-semibold text-white tracking-wider uppercase mb-4">
            Devotee Services
          </h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link to="/account" className="hover:text-white transition-colors">Track Your Order</Link></li>
            <li><Link to="/wishlist" className="hover:text-white transition-colors">Saved Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-white transition-colors">Sacred Basket & Coupons</Link></li>
            <li><Link to="/shop?bestseller=true" className="hover:text-white transition-colors">Bestselling Offerings</Link></li>
            <li><Link to="/shop?minPrice=1500" className="hover:text-white transition-colors">Heirloom Brass & Mandir Sets</Link></li>
          </ul>
        </div>

        {/* Newsletter */}
        <div>
          <h4 className="font-display text-sm font-semibold text-white tracking-wider uppercase mb-4">
            Panchang & Festival Circle
          </h4>
          <p className="text-xs text-[#E8D5A7]/75 leading-relaxed mb-4">
            Receive auspicious Ekadashi reminders, authentic Pooja Vidhi notes, and early access to Diwali & Navratri editions.
          </p>
          <form onSubmit={handleSubscribe} className="space-y-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#3F1010]/70 border border-[#C89B3C]/35 text-xs text-white placeholder:text-[#E8D5A7]/50 focus:outline-none focus:border-[#C89B3C]"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-[#C89B3C] hover:bg-[#D96B27] text-[#2A1810] hover:text-white text-xs font-bold tracking-wide flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>{submitting ? 'Joining...' : 'Join Sacred Circle'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-[#C89B3C]/20 py-5 px-4 text-center text-[11px] text-[#E8D5A7]/60">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 DevKalash Sacred Lifestyle Pvt. Ltd. All rights reserved.</span>
          <span>100% Authentic Temple-Grade Samagri | Eco-Friendly Packaging | Secure UPI & COD</span>
        </div>
      </div>
    </footer>
  );
};
