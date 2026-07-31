// =============================================================
//  ShopMe — useWishlist Hook  (synced with Django backend)
// =============================================================

import { useState, useCallback } from "react";
import { wishlistAPI } from "../services/api";

export function useWishlist(isLoggedIn) {
  const [wishlistItems, setWishlistItems] = useState([]);

  const fetchWishlist = useCallback(async () => {
    if (!isLoggedIn) return;
    const { data } = await wishlistAPI.get();
    if (data?.results || Array.isArray(data)) {
      setWishlistItems(data.results || data);
    }
  }, [isLoggedIn]);

  const toggleWishlist = useCallback(async (productId) => {
    if (!isLoggedIn) return { error: "Please log in to manage wishlist." };
    const existing = wishlistItems.find(i => i.product?.id === productId);
    if (existing) {
      await wishlistAPI.remove(existing.id);
      setWishlistItems(prev => prev.filter(i => i.id !== existing.id));
    } else {
      const { data } = await wishlistAPI.add(productId);
      if (data) setWishlistItems(prev => [...prev, data]);
    }
  }, [isLoggedIn, wishlistItems]);

  const isWishlisted = useCallback(
    (productId) => wishlistItems.some(i => i.product?.id === productId),
    [wishlistItems]
  );

  return { wishlistItems, fetchWishlist, toggleWishlist, isWishlisted };
}
