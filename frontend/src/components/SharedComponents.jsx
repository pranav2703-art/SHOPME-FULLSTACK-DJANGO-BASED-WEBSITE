// =============================================================
//  ShopMe — Shared UI Components
//  Navbar | Toast | Footer | Chatbot
// =============================================================

import React, { useState, useRef, useEffect } from "react";

// ── Toast ─────────────────────────────────────────────────────
export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, background: toast.type === "success" ? "#059669" : "#dc2626", color: "#fff", padding: "12px 20px", borderRadius: 10, fontSize: 14, fontWeight: 500, boxShadow: "0 4px 20px rgba(0,0,0,0.15)", animation: "fadeIn 0.3s ease" }}>
      {toast.msg}
    </div>
  );
}

// ── Navbar ────────────────────────────────────────────────────
export function Navbar({ search, onSearchChange, cartCount, wishlistCount, isLoggedIn, user, onCartClick, onWishlistClick, onLoginClick, onLogout, onLogoClick, onOrdersClick }) {
  return (
    <nav style={{ background: "var(--color-background-primary)", borderBottom: "1px solid var(--color-border-tertiary)", padding: "0 24px", display: "flex", alignItems: "center", gap: 20, position: "sticky", top: 0, zIndex: 100, height: 60 }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", flexShrink: 0 }} onClick={onLogoClick}>
        <span style={{ fontSize: 22 }}>🛍️</span>
        <span style={{ fontWeight: 800, fontSize: 22, color: "#1d4ed8", letterSpacing: -0.5 }}>Shop<span style={{ color: "#0ea5e9" }}>Me</span></span>
      </div>

      {/* Search */}
      <div style={{ flex: 1, maxWidth: 400, position: "relative" }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 16, color: "var(--color-text-secondary)" }}>🔍</span>
        <input value={search} onChange={e => onSearchChange(e.target.value)} placeholder="Search products…"
          style={{ width: "100%", padding: "8px 12px 8px 36px", border: "1.5px solid var(--color-border-secondary)", borderRadius: 24, fontSize: 14, boxSizing: "border-box", background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }} />
      </div>

      {/* Actions */}
      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
        {isLoggedIn && (
          <button onClick={onOrdersClick} style={{ background: "none", border: "none", cursor: "pointer", padding: "6px 10px", fontSize: 13, color: "var(--color-text-secondary)", borderRadius: 8 }}>📦 Orders</button>
        )}
        <button onClick={onWishlistClick} style={{ background: "none", border: "none", cursor: "pointer", padding: "6px 10px", fontSize: 13, color: "var(--color-text-secondary)", borderRadius: 8 }}>
          ❤️ {wishlistCount}
        </button>
        {isLoggedIn ? (
          <button onClick={onLogout} style={{ background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 20, padding: "6px 14px", fontSize: 13, cursor: "pointer", color: "#0369a1", fontWeight: 500 }}>
            👤 {user?.first_name || "Account"}
          </button>
        ) : (
          <button onClick={onLoginClick} style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 20, padding: "6px 14px", fontSize: 13, cursor: "pointer", color: "#2563eb", fontWeight: 500 }}>Sign In</button>
        )}
        <button onClick={onCartClick} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "8px 18px", fontSize: 13, cursor: "pointer", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
          🛒 Cart {cartCount > 0 && <span style={{ background: "#ef4444", borderRadius: 10, padding: "1px 7px", fontSize: 11 }}>{cartCount}</span>}
        </button>
      </div>
    </nav>
  );
}

// ── Footer ────────────────────────────────────────────────────
export function Footer() {
  return (
    <footer style={{ background: "#1e293b", color: "#94a3b8", padding: "40px 24px", marginTop: 60, textAlign: "center" }}>
      <div style={{ fontSize: 22, fontWeight: 800, color: "#fff", marginBottom: 8 }}>🛍️ ShopMe</div>
      <p style={{ fontSize: 13, marginBottom: 16 }}>Built with Django REST Framework · React.js · MySQL · JWT Auth · Claude AI</p>
      <div style={{ display: "flex", gap: 24, justifyContent: "center", fontSize: 13, marginBottom: 12 }}>
        <span style={{ color: "#60a5fa", cursor: "pointer" }}>Privacy Policy</span>
        <span style={{ color: "#60a5fa", cursor: "pointer" }}>Terms of Service</span>
        <span style={{ color: "#60a5fa", cursor: "pointer" }}>Contact Us</span>
      </div>
      <p style={{ fontSize: 12, opacity: 0.5, margin: 0 }}>© {new Date().getFullYear()} ShopMe. All rights reserved.</p>
    </footer>
  );
}

// ── Chatbot ───────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are ShopBot, the AI assistant for ShopMe — an Indian e-commerce store. Help customers with product questions, order tracking, returns, and shopping support.

Store policies:
- Free shipping on orders over ₹4,000
- 30-day hassle-free returns
- Secure JWT authentication
- Accept credit/debit cards, UPI, PayPal

Be warm, concise (under 80 words unless needed), and always quote prices in ₹.`;

const QUICK = ["Best deals?", "Track my order", "Return policy", "Shipping info"];

export function Chatbot({ isOpen, onToggle }) {
  const [messages, setMessages] = useState([{ role: "assistant", content: "Hi! I'm ShopBot 👋 Ask me about products, shipping, or returns!" }]);
  const [input,    setInput]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput("");
    const hist = [...messages, { role: "user", content: msg }];
    setMessages(hist);
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: SYSTEM_PROMPT, messages: hist.map(m => ({ role: m.role, content: m.content })) }),
      });
      const data = await res.json();
      setMessages(p => [...p, { role: "assistant", content: data.content?.[0]?.text || "Sorry, try again!" }]);
    } catch {
      setMessages(p => [...p, { role: "assistant", content: "Oops! Something went wrong." }]);
    }
    setLoading(false);
  };

  return (
    <>
      <button onClick={onToggle} style={{ position: "fixed", bottom: 28, right: 28, width: 56, height: 56, background: isOpen ? "#ef4444" : "#1d4ed8", color: "#fff", border: "none", borderRadius: "50%", fontSize: 22, cursor: "pointer", boxShadow: "0 4px 20px rgba(0,0,0,0.25)", zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}>
        {isOpen ? "✕" : "🤖"}
      </button>

      {isOpen && (
        <div style={{ position: "fixed", bottom: 96, right: 28, width: 360, height: 500, background: "var(--color-background-primary)", borderRadius: 18, boxShadow: "0 20px 60px rgba(0,0,0,0.2)", zIndex: 499, display: "flex", flexDirection: "column", overflow: "hidden", border: "1px solid var(--color-border-secondary)" }}>
          <div style={{ background: "#1d4ed8", padding: "16px 18px", display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, background: "rgba(255,255,255,0.2)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🤖</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>ShopBot</div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 11, display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 6, height: 6, background: "#4ade80", borderRadius: "50%", display: "inline-block" }} />Online · AI Powered
              </div>
            </div>
            <div style={{ marginLeft: "auto", fontSize: 10, color: "rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.15)", padding: "3px 8px", borderRadius: 10 }}>claude-sonnet</div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "80%", padding: "10px 14px", borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", background: m.role === "user" ? "#1d4ed8" : "var(--color-background-secondary)", color: m.role === "user" ? "#fff" : "var(--color-text-primary)", fontSize: 13, lineHeight: 1.5 }}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", gap: 4, padding: "10px 14px", background: "var(--color-background-secondary)", borderRadius: "16px 16px 16px 4px", width: "fit-content" }}>
                {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, background: "#94a3b8", borderRadius: "50%", animation: `bounce 1s ${i*0.15}s infinite` }} />)}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div style={{ padding: "0 12px 8px", display: "flex", gap: 6, flexWrap: "wrap" }}>
            {QUICK.map(s => <button key={s} onClick={() => send(s)} style={{ background: "var(--color-background-secondary)", border: "1px solid var(--color-border-secondary)", borderRadius: 12, padding: "4px 10px", fontSize: 11, cursor: "pointer", color: "var(--color-text-secondary)" }}>{s}</button>)}
          </div>

          <div style={{ padding: "10px 12px", borderTop: "1px solid var(--color-border-tertiary)", display: "flex", gap: 8 }}>
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Ask ShopBot anything…"
              style={{ flex: 1, padding: "9px 14px", border: "1.5px solid var(--color-border-secondary)", borderRadius: 20, fontSize: 13, background: "var(--color-background-secondary)", color: "var(--color-text-primary)" }} />
            <button onClick={() => send()} disabled={loading} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, opacity: loading ? 0.6 : 1 }}>➤</button>
          </div>
        </div>
      )}
    </>
  );
}
