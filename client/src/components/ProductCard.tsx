import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { Product } from '../types';
import { formatINR, handleImageError, resolveImageUrl } from '../lib/api';
import { useStore } from '../context/StoreContext';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const [adding, setAdding] = useState(false);
  const wishlisted = isInWishlist(product.id);

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setAdding(true);
    await addToCart(product, 1);
    setAdding(false);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await toggleWishlist(product);
  };

  const primaryTag = product.tags[0];

  return (
    <div className="card-luxury rounded-2xl overflow-hidden flex flex-col group h-full bg-white">
      <Link
        to={`/product/${product.slug}`}
        className="relative aspect-square overflow-hidden bg-white p-4 border-b border-[#C89B3C]/15 flex items-center justify-center"
      >
        <img
          src={resolveImageUrl(product.images[0])}
          alt={product.title}
          loading="lazy"
          onError={handleImageError}
          className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
        />

        {/* Wishlist Button (top-right, non-intrusive) */}
        <button
          onClick={handleWishlist}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-xs border cursor-pointer ${
            wishlisted
              ? 'bg-[#5B1A1A] text-white border-[#5B1A1A]'
              : 'bg-white/95 text-[#5B1A1A] border-[#C89B3C]/30 hover:bg-[#5B1A1A] hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {product.stock === 0 && (
          <div className="absolute inset-0 bg-[#2A1810]/55 flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-white text-[#5B1A1A] text-xs font-bold uppercase tracking-wider">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col">
        {/* Clean Metadata + Badges Strip (zero photo overlap) */}
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#9A3810] truncate">
            {product.categoryName}
          </span>
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FBF3E4] border border-[#C89B3C]/50 shrink-0 text-[11px] font-bold text-[#2A1810]">
            <span>{product.rating.toFixed(1)}</span>
            <Star className="w-3 h-3 fill-[#B87A14] text-[#B87A14]" />
            <span className="text-[#4A362B] font-semibold">({product.reviewCount})</span>
          </div>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-editorial text-[15px] font-semibold text-[#2A1810] group-hover:text-[#5B1A1A] transition-colors line-clamp-2 leading-snug mb-1"
        >
          {product.title}
        </Link>

        <p className="text-xs text-[#4A362B] line-clamp-2 mb-2.5 leading-relaxed">
          {product.shortDescription}
        </p>

        {/* Tag & Variant Chips */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {primaryTag && (
            <span className="px-2 py-0.5 rounded-md bg-[#F9EFE0] text-[#4A1212] border border-[#C89B3C]/45 text-[10px] font-bold tracking-wide">
              {primaryTag}
            </span>
          )}
          {product.variants.length > 1 && (
            <span className="px-2 py-0.5 rounded-md bg-[#EFE4D4] text-[#2A1810] border border-[#C89B3C]/30 text-[10px] font-semibold">
              {product.variants.length} options
            </span>
          )}
        </div>

        <div className="mt-auto pt-3 border-t border-[#C89B3C]/20 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-lg font-bold text-[#5B1A1A]">{formatINR(product.price)}</span>
              {product.mrp > product.price && (
                <span className="text-xs text-[#5C463B] line-through">{formatINR(product.mrp)}</span>
              )}
              {product.discountPercent > 0 && (
                <span className="text-[11px] font-bold text-emerald-800">
                  {product.discountPercent}% off
                </span>
              )}
            </div>
            <span className="text-[11px] font-medium text-[#4A362B] block truncate max-w-[140px]">
              {product.variants[0]?.label || product.weight}
            </span>
          </div>

          <button
            onClick={handleAdd}
            disabled={adding || product.stock === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] disabled:opacity-50 text-[#FDF8F0] text-xs font-semibold tracking-wide transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{adding ? 'Adding...' : 'Add'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
