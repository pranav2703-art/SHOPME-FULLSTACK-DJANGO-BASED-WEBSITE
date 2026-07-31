// =============================================================
//  ShopMe — HomePage  (products from Django API)
// =============================================================

import React, { useState, useEffect } from "react";
import { productsAPI } from "../services/api";

const BADGE_COLORS = { "Best Seller": "#059669", "New": "#2563eb", "Hot": "#dc2626", "Sale": "#7c3aed" };

function Badge({ text }) {
  if (!text) return null;
  return <span style={{ background: BADGE_COLORS[text] || "#6b7280", color: "#fff", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 20, textTransform: "uppercase", letterSpacing: 0.5 }}>{text}</span>;
}

function Stars({ rating }) {
  const r = parseFloat(rating);
  return (
    <span style={{ color: "#f59e0b", fontSize: 13 }}>
      {"★".repeat(Math.floor(r))}{"☆".repeat(5 - Math.floor(r))}
      <span style={{ color: "var(--color-text-secondary)", marginLeft: 4, fontSize: 12 }}>{r}</span>
    </span>
  );
}

function ProductCard({ product, isWishlisted, onAddToCart, onToggleWishlist }) {
  return (
    <div
      style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 14, overflow: "hidden", transition: "transform 0.15s, box-shadow 0.15s", cursor: "pointer" }}
      onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.1)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ background: "#f8fafc", padding: "24px", textAlign: "center", position: "relative", fontSize: 64 }}>
        {product.image_emoji || "📦"}
        <div style={{ position: "absolute", top: 12, left: 12 }}><Badge text={product.badge} /></div>
        <button onClick={e => { e.stopPropagation(); onToggleWishlist(product.id); }}
          style={{ position: "absolute", top: 10, right: 10, background: "none", border: "none", cursor: "pointer", fontSize: 18 }}
          aria-label="Wishlist">{isWishlisted ? "❤️" : "🤍"}</button>
      </div>
      <div style={{ padding: "16px" }}>
        <div style={{ fontSize: 11, color: "#2563eb", fontWeight: 600, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{product.category_name}</div>
        <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 4 }}>{product.name}</div>
        <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 8 }}>{product.description}</div>
        <Stars rating={product.rating} />
        <span style={{ fontSize: 11, color: "var(--color-text-secondary)", marginLeft: 4 }}>({product.review_count})</span>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 12 }}>
          <span style={{ fontSize: 20, fontWeight: 800, color: "#1d4ed8" }}>₹{Number(product.price).toLocaleString("en-IN")}</span>
          <button onClick={() => onAddToCart(product)} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "8px 16px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>+ Add to Cart</button>
        </div>
      </div>
    </div>
  );
}

const TRUST_BADGES = [
  { icon: "🚚", label: "Free Shipping", sub: "Orders over ₹4,000" },
  { icon: "🔄", label: "Easy Returns",  sub: "30-day policy" },
  { icon: "🔒", label: "Secure Payment", sub: "JWT protected" },
  { icon: "⭐", label: "Top Rated",     sub: "4.5+ avg rating" },
];

export default function HomePage({ search, isWishlisted, onAddToCart, onToggleWishlist }) {
  const [products,   setProducts]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [category,   setCategory]   = useState("");
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    productsAPI.categories().then(({ data }) => {
      if (data) setCategories([{ id: "", name: "All", slug: "" }, ...(data.results || data)]);
    });
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (search)   params.search = search;
    if (category) params["category__slug"] = category;
    productsAPI.list(params).then(({ data }) => {
      if (data) setProducts(data.results || data);
      setLoading(false);
    });
  }, [search, category]);

  return (
    <>
      {/* Hero */}
      {!search && (
        <div style={{ background: "linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)", borderRadius: 16, padding: "40px 48px", marginBottom: 32, color: "#fff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, opacity: 0.8, marginBottom: 8, letterSpacing: 1, textTransform: "uppercase" }}>Welcome to ShopMe</div>
            <h1 style={{ margin: "0 0 12px", fontSize: 36, fontWeight: 800, lineHeight: 1.2 }}>Shop Smarter,<br />Live Better ✨</h1>
            <p style={{ margin: "0 0 20px", opacity: 0.85, fontSize: 15 }}>Free shipping on orders over ₹4,000 · 30-day returns</p>
            <button onClick={() => document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" })} style={{ background: "#fff", color: "#1d4ed8", border: "none", borderRadius: 24, padding: "12px 28px", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>Shop Now →</button>
          </div>
          <div style={{ fontSize: 100, opacity: 0.3 }}>🛍️</div>
        </div>
      )}

      {/* Trust Badges */}
      {!search && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 28 }}>
          {TRUST_BADGES.map((b, i) => (
            <div key={i} style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 24 }}>{b.icon}</span>
              <div><div style={{ fontWeight: 600, fontSize: 13 }}>{b.label}</div><div style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{b.sub}</div></div>
            </div>
          ))}
        </div>
      )}

      {/* Category Tabs */}
      <div id="products-section" style={{ display: "flex", gap: 8, marginBottom: 24, flexWrap: "wrap" }}>
        {categories.map(c => (
          <button key={c.id} onClick={() => setCategory(c.slug)}
            style={{ padding: "7px 18px", borderRadius: 20, border: "1.5px solid", borderColor: category === c.slug ? "#1d4ed8" : "var(--color-border-secondary)", background: category === c.slug ? "#1d4ed8" : "var(--color-background-primary)", color: category === c.slug ? "#fff" : "var(--color-text-primary)", fontSize: 13, fontWeight: 500, cursor: "pointer", transition: "all 0.15s" }}>
            {c.name}
          </button>
        ))}
      </div>

      {/* Products Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--color-text-secondary)" }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>⏳</div>Loading products…
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 20 }}>
          {products.map(p => (
            <ProductCard key={p.id} product={p} isWishlisted={isWishlisted(p.id)} onAddToCart={() => onAddToCart(p.id)} onToggleWishlist={onToggleWishlist} />
          ))}
        </div>
      )}

      {!loading && products.length === 0 && (
        <div style={{ textAlign: "center", padding: "60px 20px", color: "var(--color-text-secondary)" }}>
          <div style={{ fontSize: 48 }}>🔍</div>
          <p style={{ fontSize: 16, marginTop: 12 }}>No products found{search ? ` for "${search}"` : ""}.</p>
        </div>
      )}
    </>
  );
}
