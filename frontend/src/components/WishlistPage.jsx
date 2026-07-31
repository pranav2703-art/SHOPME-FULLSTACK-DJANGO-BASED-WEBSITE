// =============================================================
//  ShopMe — WishlistPage
// =============================================================

import React from "react";

export default function WishlistPage({ wishlistItems, onAddToCart, onRemove, onBrowse, isLoggedIn, onLoginClick }) {
  if (!isLoggedIn) return (
    <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--color-background-primary)", borderRadius: 16 }}>
      <div style={{ fontSize: 56 }}>🔒</div>
      <p style={{ marginTop: 12 }}>Please sign in to view your wishlist</p>
      <button onClick={onLoginClick} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "10px 24px", cursor: "pointer", fontWeight: 600, marginTop: 12 }}>Sign In</button>
    </div>
  );

  if (!wishlistItems.length) return (
    <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--color-background-primary)", borderRadius: 16 }}>
      <div style={{ fontSize: 56 }}>❤️</div>
      <p style={{ color: "var(--color-text-secondary)", marginTop: 12 }}>No items in wishlist</p>
      <button onClick={onBrowse} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "10px 24px", cursor: "pointer", fontWeight: 600, marginTop: 12 }}>Discover Products</button>
    </div>
  );

  return (
    <div>
      <h2 style={{ fontWeight: 800, marginBottom: 24 }}>❤️ Wishlist ({wishlistItems.length})</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
        {wishlistItems.map(item => (
          <div key={item.id} style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 12, padding: 16, textAlign: "center" }}>
            <div style={{ fontSize: 52, marginBottom: 8 }}>{item.product?.image_emoji || "📦"}</div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>{item.product?.name}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#1d4ed8", marginBottom: 12 }}>₹{Number(item.product?.price).toLocaleString("en-IN")}</div>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => onAddToCart(item.product?.id)} style={{ flex: 1, background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 8, padding: "8px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Add to Cart</button>
              <button onClick={() => onRemove(item.product?.id)} style={{ background: "none", border: "1px solid #fca5a5", borderRadius: 8, padding: "8px 10px", cursor: "pointer", color: "#ef4444" }}>✕</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
