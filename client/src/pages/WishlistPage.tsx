import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, handleImageError, resolveImageUrl } from '../lib/api';

export const WishlistPage: React.FC = () => {
  const { wishlist, toggleWishlist, addToCart } = useStore();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D96B27]">Saved Collection</span>
        <h1 className="font-display text-3xl font-bold text-[#5B1A1A] mt-1">Your Sacred Wishlist</h1>
        <p className="text-sm text-[#6E5A4F] mt-1">
          {wishlist.length} saved {wishlist.length === 1 ? 'item' : 'items'} ready to move to your pooja basket.
        </p>
      </div>

      {wishlist.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#C89B3C]/25 p-14 text-center">
          <Heart className="w-10 h-10 text-[#C89B3C] mx-auto mb-3" />
          <h2 className="font-display text-xl font-bold text-[#5B1A1A] mb-2">No Saved Offerings Yet</h2>
          <p className="text-sm text-[#6E5A4F] max-w-md mx-auto mb-6">
            Save brass murtis, festival hampers, or daily samagri while browsing to compare and order later.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#5B1A1A] text-white text-xs font-bold hover:bg-[#3F1010]"
          >
            <span>Explore Catalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {wishlist.map((product) => (
            <div key={product.id} className="card-luxury rounded-2xl overflow-hidden flex flex-col">
              <Link
                to={`/product/${product.slug}`}
                className="aspect-square bg-white p-3 border-b border-[#C89B3C]/15 overflow-hidden flex items-center justify-center"
              >
                <img src={resolveImageUrl(product.images[0])} alt={product.title} onError={handleImageError} className="w-full h-full object-contain" />
              </Link>
              <div className="p-4 flex-1 flex flex-col">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D96B27]">
                  {product.categoryName}
                </span>
                <Link
                  to={`/product/${product.slug}`}
                  className="font-editorial text-base font-bold text-[#2A1810] hover:text-[#5B1A1A] mt-1 line-clamp-2"
                >
                  {product.title}
                </Link>
                <div className="flex items-baseline gap-2 mt-2 mb-4">
                  <span className="text-lg font-bold text-[#5B1A1A]">{formatINR(product.price)}</span>
                  {product.mrp > product.price && (
                    <span className="text-xs text-[#6E5A4F] line-through">{formatINR(product.mrp)}</span>
                  )}
                </div>

                <div className="mt-auto flex gap-2">
                  <button
                    onClick={async () => {
                      await addToCart(product, 1);
                      await toggleWishlist(product);
                    }}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Cart</span>
                  </button>
                  <button
                    onClick={() => toggleWishlist(product)}
                    aria-label="Remove from wishlist"
                    className="p-2.5 rounded-xl border border-[#C89B3C]/35 text-[#6E5A4F] hover:text-[#5B1A1A] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
