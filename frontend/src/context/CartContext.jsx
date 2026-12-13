import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CartContext = createContext(null);
const CART_KEY = 'ggbd_cart_v1';
const WISHLIST_KEY = 'ggbd_wishlist_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  const addItem = (product, potOption = null, quantity = 1) => {
    const chosenPot = potOption || (product.pot_options && product.pot_options[0]) || {
      id: 'standard',
      name_en: 'Standard Ceramic',
      name_bn: 'স্ট্যান্ডার্ড সিরামিক',
      price_delta: 0,
    };
    const unitPrice = Math.max(100, Number(product.price_bdt) + Number(chosenPot.price_delta || 0));
    const key = `${product.id}:${chosenPot.id}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(product.stock || 50, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          key,
          product_id: product.id,
          slug: product.slug,
          name_en: product.name_en,
          name_bn: product.name_bn,
          image: (product.images && product.images[0]) || '/images/cat-golden.jpg',
          pot_option_id: chosenPot.id,
          pot_name_en: chosenPot.name_en,
          pot_name_bn: chosenPot.name_bn,
          unit_price_bdt: unitPrice,
          quantity: Math.max(1, quantity),
          stock: product.stock,
        },
      ];
    });
  };

  const updateQuantity = (key, deltaOrValue, absolute = false) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.key !== key) return item;
          const nextQty = absolute ? deltaOrValue : item.quantity + deltaOrValue;
          if (nextQty <= 0) return null;
          return { ...item, quantity: Math.min(item.stock || 50, nextQty) };
        })
        .filter(Boolean)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => setItems([]);

  const toggleWishlist = (product) => {
    setWishlist((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      if (exists) return prev.filter((p) => p.id !== product.id);
      return [
        ...prev,
        {
          id: product.id,
          slug: product.slug,
          name_en: product.name_en,
          name_bn: product.name_bn,
          price_bdt: product.price_bdt,
          image: (product.images && product.images[0]) || '/images/cat-golden.jpg',
        },
      ];
    });
  };

  const isWishlisted = (productId) => wishlist.some((p) => p.id === productId);

  const summary = useMemo(() => {
    const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
    const subtotal = items.reduce((acc, i) => acc + i.unit_price_bdt * i.quantity, 0);
    return { itemCount, subtotal };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        isCartOpen,
        setIsCartOpen,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        toggleWishlist,
        isWishlisted,
        itemCount: summary.itemCount,
        subtotal: summary.subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
