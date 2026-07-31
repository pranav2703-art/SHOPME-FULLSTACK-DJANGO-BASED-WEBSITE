// =============================================================
//  ShopMe — LoginModal  (Real JWT Auth)
// =============================================================

import React, { useState } from "react";

export default function LoginModal({ onClose, onLogin, onRegister }) {
  const [authMode, setAuthMode] = useState("login");
  const [form,     setForm]     = useState({ email: "", password: "", password2: "", first_name: "", last_name: "" });
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    let result;
    if (authMode === "login") {
      result = await onLogin(form.email, form.password);
    } else {
      if (form.password !== form.password2) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }
      result = await onRegister({
        email:      form.email,
        password:   form.password,
        password2:  form.password2,
        first_name: form.first_name,
        last_name:  form.last_name,
      });
    }

    setLoading(false);
    if (result?.error) {
      setError(typeof result.error === "string" ? result.error : "Something went wrong.");
    } else {
      onClose();
    }
  };

  const field = (key, label, type = "text", placeholder = "") => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 5, color: "var(--color-text-secondary)" }}>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={form[key]}
        onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
        required
        style={{
          width: "100%", padding: "10px 14px",
          border: "1px solid var(--color-border-primary)",
          borderRadius: 8, fontSize: 14, boxSizing: "border-box",
          background: "var(--color-background-primary)",
          color: "var(--color-text-primary)",
        }}
      />
    </div>
  );

  return (
    <div
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center" }}
      onClick={onClose}
    >
      <div
        style={{ background: "var(--color-background-primary)", borderRadius: 16, padding: 32, width: 380, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700 }}>
            {authMode === "login" ? "Sign In" : "Create Account"}
          </h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "var(--color-text-secondary)" }}>✕</button>
        </div>

        {/* JWT Badge */}
        <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: "9px 14px", marginBottom: 18, fontSize: 12, color: "#166534" }}>
          🔒 Secured with JWT Authentication
        </div>

        {/* Error */}
        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "9px 14px", marginBottom: 14, fontSize: 13, color: "#dc2626" }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {authMode === "signup" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div>
                {field("first_name", "First Name", "text", "John")}
              </div>
              <div>
                {field("last_name", "Last Name", "text", "Doe")}
              </div>
            </div>
          )}
          {field("email",    "Email",    "email",    "you@example.com")}
          {field("password", "Password", "password", "••••••••")}
          {authMode === "signup" && field("password2", "Confirm Password", "password", "••••••••")}

          <button
            type="submit"
            disabled={loading}
            style={{ width: "100%", padding: "12px", background: loading ? "#93c5fd" : "#1d4ed8", color: "#fff", border: "none", borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", marginTop: 4 }}
          >
            {loading ? "Please wait…" : (authMode === "login" ? "Sign In" : "Create Account")}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: 14, fontSize: 13, color: "var(--color-text-secondary)" }}>
          {authMode === "login" ? "Don't have an account? " : "Already have one? "}
          <span style={{ color: "#2563eb", cursor: "pointer", fontWeight: 500 }}
            onClick={() => { setAuthMode(authMode === "login" ? "signup" : "login"); setError(""); }}>
            {authMode === "login" ? "Sign up" : "Sign in"}
          </span>
        </p>
      </div>
    </div>
  );
}
