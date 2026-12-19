import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { apiFetch } from '../lib/api';
import { CartItem, Product } from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const GUEST_CART_KEY = 'dk_guest_cart';
const GUEST_WISHLIST_KEY = 'dk_guest_wishlist';
export const FREE_SHIPPING_THRESHOLD = 499;

interface AppliedCoupon {
  code: string;
  description: string;
  discountAmount: number;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: Product[];
  cartCount: number;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  appliedCoupon: AppliedCoupon | null;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number, variantLabel?: string, openDrawer?: boolean) => Promise<void>;
  updateCartQty: (itemId: number, quantity: number) => Promise<void>;
  removeCartItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  toggleWishlist: (product: Product) => Promise<void>;
  isInWishlist: (productId: number) => boolean;
  applyCoupon: (code: string) => Promise<boolean>;
  removeCoupon: () => void;
}

const StoreContext = createContext<StoreContextValue>({} as StoreContextValue);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);

  const loadGuestCart = (): CartItem[] => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
    } catch {
      return [];
    }
  };

  const loadGuestWishlist = (): Product[] => {
    try {
      return JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  };

  // Sync cart & wishlist when auth user changes
  useEffect(() => {
    let active = true;
    const sync = async () => {
      if (user) {
        const guestItems = loadGuestCart();
        try {
          if (guestItems.length > 0) {
            const synced = await apiFetch<{ items: CartItem[] }>('/api/cart/sync', {
              method: 'POST',
              body: JSON.stringify({
                items: guestItems.map((i) => ({
                  productId: i.productId,
                  variantLabel: i.variantLabel,
                  quantity: i.quantity,
                })),
              }),
            });
            localStorage.removeItem(GUEST_CART_KEY);
            if (active) setCart(synced.items);
          } else {
            const data = await apiFetch<{ items: CartItem[] }>('/api/cart');
            if (active) setCart(data.items);
          }
          const wishData = await apiFetch<{ items: Product[] }>('/api/wishlist');
          if (active) setWishlist(wishData.items);
        } catch {
          // Fallback silently
        }
      } else {
        if (active) {
          setCart(loadGuestCart());
          setWishlist(loadGuestWishlist());
        }
      }
    };
    sync();
    return () => {
      active = false;
    };
  }, [user]);

  const subtotal = useMemo(() => cart.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0), [cart]);
  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);

  // Revalidate coupon automatically when subtotal changes
  useEffect(() => {
    if (!appliedCoupon || subtotal <= 0) {
      if (subtotal === 0 && appliedCoupon) setAppliedCoupon(null);
      return;
    }
    apiFetch<{ coupon: AppliedCoupon }>('/api/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code: appliedCoupon.code, subtotal }),
    })
      .then((res) => setAppliedCoupon(res.coupon))
      .catch(() => setAppliedCoupon(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const shippingFee = cart.length === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : 49;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const addToCart = useCallback(
    async (product: Product, quantity = 1, variantLabel?: string, openDrawer = true) => {
      if (product.stock < 1) {
        showToast('This sacred item is currently out of stock.', 'error');
        return;
      }

      const resolvedVariant = variantLabel || product.variants[0]?.label || 'Standard';
      const variantObj = product.variants.find((v) => v.label === resolvedVariant);
      const unitPrice = variantObj ? variantObj.price : product.price;
      const unitMrp = variantObj ? variantObj.mrp : product.mrp;

      if (user) {
        try {
          const data = await apiFetch<{ items: CartItem[] }>('/api/cart/items', {
            method: 'POST',
            body: JSON.stringify({ productId: product.id, variantLabel: resolvedVariant, quantity }),
          });
          setCart(data.items);
          showToast(`Added "${product.title}" to your sacred cart.`);
          if (openDrawer) setCartDrawerOpen(true);
        } catch (err) {
          showToast((err as Error).message, 'error');
        }
      } else {
        setCart((prev) => {
          const existingIdx = prev.findIndex(
            (i) => i.productId === product.id && i.variantLabel === resolvedVariant
          );
          let next: CartItem[];
          if (existingIdx >= 0) {
            next = prev.map((item, idx) =>
              idx === existingIdx
                ? { ...item, quantity: Math.min(item.quantity + quantity, product.stock) }
                : item
            );
          } else {
            next = [
              {
                id: Date.now(),
                productId: product.id,
                slug: product.slug,
                title: product.title,
                categoryName: product.categoryName,
                variantLabel: resolvedVariant,
                unitPrice,
                unitMrp,
                quantity: Math.min(quantity, product.stock),
                stock: product.stock,
                image: product.images[0] || '',
              },
              ...prev,
            ];
          }
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
          return next;
        });
        showToast(`Added "${product.title}" to your sacred cart.`);
        if (openDrawer) setCartDrawerOpen(true);
      }
    },
    [user, showToast]
  );

  const updateCartQty = useCallback(
    async (itemId: number, quantity: number) => {
      if (user) {
        try {
          const data = await apiFetch<{ items: CartItem[] }>(`/api/cart/items/${itemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity }),
          });
          setCart(data.items);
        } catch (err) {
          showToast((err as Error).message, 'error');
        }
      } else {
        setCart((prev) => {
          const next =
            quantity < 1
              ? prev.filter((i) => i.id !== itemId)
              : prev.map((i) => (i.id === itemId ? { ...i, quantity: Math.min(quantity, i.stock) } : i));
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
          return next;
        });
      }
    },
    [user, showToast]
  );

  const removeCartItem = useCallback(
    async (itemId: number) => {
      if (user) {
        try {
          const data = await apiFetch<{ items: CartItem[] }>(`/api/cart/items/${itemId}`, {
            method: 'DELETE',
          });
          setCart(data.items);
          showToast('Item removed from cart.', 'info');
        } catch (err) {
          showToast((err as Error).message, 'error');
        }
      } else {
        setCart((prev) => {
          const next = prev.filter((i) => i.id !== itemId);
          localStorage.setItem(GUEST_CART_KEY, JSON.stringify(next));
          return next;
        });
        showToast('Item removed from cart.', 'info');
      }
    },
    [user, showToast]
  );

  const clearCart = useCallback(async () => {
    if (user) {
      await apiFetch('/api/cart', { method: 'DELETE' }).catch(() => {});
    } else {
      localStorage.removeItem(GUEST_CART_KEY);
    }
    setCart([]);
    setAppliedCoupon(null);
  }, [user]);

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (user) {
        try {
          const data = await apiFetch<{ added: boolean; items: Product[] }>('/api/wishlist/toggle', {
            method: 'POST',
            body: JSON.stringify({ productId: product.id }),
          });
          setWishlist(data.items);
          showToast(
            data.added ? `Saved "${product.title}" to your wishlist.` : `Removed "${product.title}" from wishlist.`,
            data.added ? 'success' : 'info'
          );
        } catch (err) {
          showToast((err as Error).message, 'error');
        }
      } else {
        setWishlist((prev) => {
          const exists = prev.some((p) => p.id === product.id);
          const next = exists ? prev.filter((p) => p.id !== product.id) : [product, ...prev];
          localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
          showToast(
            exists ? `Removed "${product.title}" from wishlist.` : `Saved "${product.title}" to your wishlist.`,
            exists ? 'info' : 'success'
          );
          return next;
        });
      }
    },
    [user, showToast]
  );

  const isInWishlist = useCallback(
    (productId: number) => wishlist.some((p) => p.id === productId),
    [wishlist]
  );

  const applyCoupon = useCallback(
    async (code: string): Promise<boolean> => {
      try {
        const res = await apiFetch<{ coupon: AppliedCoupon }>('/api/coupons/validate', {
          method: 'POST',
          body: JSON.stringify({ code, subtotal }),
        });
        setAppliedCoupon(res.coupon);
        showToast(`Coupon ${res.coupon.code} applied! You save ₹${res.coupon.discountAmount.toLocaleString('en-IN')}.`);
        return true;
      } catch (err) {
        showToast((err as Error).message, 'error');
        return false;
      }
    },
    [subtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    showToast('Coupon removed.', 'info');
  }, [showToast]);

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        subtotal,
        discountAmount,
        shippingFee,
        total,
        appliedCoupon,
        cartDrawerOpen,
        setCartDrawerOpen,
        addToCart,
        updateCartQty,
        removeCartItem,
        clearCart,
        toggleWishlist,
        isInWishlist,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
