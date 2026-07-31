// =============================================================
//  ShopMe — useCart Hook  (synced with Django backend)
// =============================================================

import { useState, useCallback } from "react";
import { cartAPI } from "../services/api";

export function useCart(isLoggedIn) {
  const [cart,       setCart]       = useState({ items: [], subtotal: 0, shipping_fee: 0, grand_total: 0, free_shipping: false });
  const [cartLoading, setCartLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    if (!isLoggedIn) return;
    setCartLoading(true);
    const { data } = await cartAPI.get();
    if (data) setCart(data);
    setCartLoading(false);
  }, [isLoggedIn]);

  const addToCart = useCallback(async (productId) => {
    if (!isLoggedIn) return { error: "Please log in to add items to cart." };
    const { data, error } = await cartAPI.add(productId, 1);
    if (data) await fetchCart();
    return { data, error };
  }, [isLoggedIn, fetchCart]);

  const removeFromCart = useCallback(async (itemId) => {
    await cartAPI.remove(itemId);
    await fetchCart();
  }, [fetchCart]);

  const updateQty = useCallback(async (itemId, quantity) => {
    if (quantity < 1) return removeFromCart(itemId);
    const { data } = await cartAPI.update(itemId, quantity);
    if (data) await fetchCart();
  }, [fetchCart, removeFromCart]);

  const clearCart = useCallback(async () => {
    await cartAPI.clear();
    setCart({ items: [], subtotal: 0, shipping_fee: 0, grand_total: 0, free_shipping: false });
  }, []);

  const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

  return {
    cart,
    cartCount,
    cartLoading,
    fetchCart,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
  };
}
