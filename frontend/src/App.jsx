// =============================================================
//  ShopMe — App.jsx  (Full-Stack Root Component)
//  Django REST API + MySQL + JWT + React + Claude AI Chatbot
// =============================================================

import React, { useState, useEffect } from "react";

// Hooks
import { useAuth }      from "./hooks/useAuth";
import { useCart }      from "./hooks/useCart";
import { useWishlist }  from "./hooks/useWishlist";
import { useToast }     from "./hooks/useToast";

// Pages
import HomePage      from "./components/HomePage";
import CartPage      from "./components/CartPage";
import WishlistPage  from "./components/WishlistPage";
import OrdersPage    from "./components/OrdersPage";
import LoginModal    from "./components/LoginModal";

// Shared
import { Toast, Navbar, Footer, Chatbot } from "./components/SharedComponents";

export default function App() {
  // ── Navigation ────────────────────────────────────────────
  const [page, setPage] = useState("home");

  // ── Search ────────────────────────────────────────────────
  const [search, setSearch] = useState("");

  // ── UI State ──────────────────────────────────────────────
  const [showLogin, setShowLogin] = useState(false);
  const [chatOpen,  setChatOpen]  = useState(false);

  // ── Hooks ─────────────────────────────────────────────────
  const { user, isLoggedIn, authLoading, login, register, logout } = useAuth();
  const { toast, showToast } = useToast();

  const {
    cart, cartCount, cartLoading,
    fetchCart, addToCart, updateQty, removeFromCart,
  } = useCart(isLoggedIn);

  const {
    wishlistItems, fetchWishlist, toggleWishlist, isWishlisted,
  } = useWishlist(isLoggedIn);

  // Load cart + wishlist whenever user logs in
  useEffect(() => {
    if (isLoggedIn) {
      fetchCart();
      fetchWishlist();
    }
  }, [fetchCart, fetchWishlist, isLoggedIn]);

  // ── Handlers ─────────────────────────────────────────────
  const handleAddToCart = async (productId) => {
    if (!isLoggedIn) { setShowLogin(true); return; }
    const { error } = await addToCart(productId);
    if (error) showToast(error, "error");
    else       showToast("Added to cart! 🛒");
  };

  const handleToggleWishlist = async (productId) => {
    if (!isLoggedIn) { setShowLogin(true); return; }
    await toggleWishlist(productId);
    showToast(isWishlisted(productId) ? "Removed from wishlist" : "Added to wishlist ❤️");
  };

  const handleLogin = async (email, password) => {
    const result = await login(email, password);
    if (!result.error) showToast(`Welcome back, ${result.data?.user?.first_name || ""}! 👋`);
    return result;
  };

  const handleRegister = async (payload) => {
    const result = await register(payload);
    if (!result.error) showToast(`Account created! Welcome, ${result.data?.user?.first_name}! 🎉`);
    return result;
  };

  const handleLogout = async () => {
    await logout();
    showToast("Signed out successfully", "error");
    setPage("home");
  };

  const handleSearchChange = (val) => {
    setSearch(val);
    setPage("home");
  };

  // Show loading spinner while restoring auth
  if (authLoading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", fontFamily: "'Segoe UI', sans-serif" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🛍️</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#1d4ed8" }}>ShopMe</div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 6 }}>Loading…</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", minHeight: "100vh", background: "#f8fafc" }}>

      {/* Global Toast */}
      <Toast toast={toast} />

      {/* Auth Modal */}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      )}

      {/* Navbar */}
      <Navbar
        search={search}
        onSearchChange={handleSearchChange}
        cartCount={cartCount}
        wishlistCount={wishlistItems.length}
        isLoggedIn={isLoggedIn}
        user={user}
        onCartClick={() => setPage("cart")}
        onWishlistClick={() => setPage("wishlist")}
        onLoginClick={() => setShowLogin(true)}
        onLogout={handleLogout}
        onLogoClick={() => { setPage("home"); setSearch(""); }}
        onOrdersClick={() => setPage("orders")}
      />

      {/* Page Content */}
      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 20px" }}>

        {page === "home" && (
          <HomePage
            search={search}
            isWishlisted={isWishlisted}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {page === "cart" && (
          <CartPage
            cart={cart}
            cartLoading={cartLoading}
            onUpdateQty={updateQty}
            onRemove={removeFromCart}
            onBrowse={() => setPage("home")}
            isLoggedIn={isLoggedIn}
            onLoginClick={() => setShowLogin(true)}
            fetchCart={fetchCart}
            showToast={showToast}
            onNavigate={setPage}
          />
        )}

        {page === "wishlist" && (
          <WishlistPage
            wishlistItems={wishlistItems}
            onAddToCart={handleAddToCart}
            onRemove={handleToggleWishlist}
            onBrowse={() => setPage("home")}
            isLoggedIn={isLoggedIn}
            onLoginClick={() => setShowLogin(true)}
          />
        )}

        {page === "orders" && (
          <OrdersPage
            isLoggedIn={isLoggedIn}
            onLoginClick={() => setShowLogin(true)}
            onBrowse={() => setPage("home")}
          />
        )}

      </div>

      {/* Footer */}
      {page === "home" && <Footer />}

      {/* AI Chatbot */}
      <Chatbot isOpen={chatOpen} onToggle={() => setChatOpen(o => !o)} />

      {/* Global CSS */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: none; } }
        @keyframes bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-6px); } }
        input:focus, textarea:focus { outline: none; border-color: #2563eb !important; }
        button:active { opacity: 0.85; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
      `}</style>
    </div>
  );
}
