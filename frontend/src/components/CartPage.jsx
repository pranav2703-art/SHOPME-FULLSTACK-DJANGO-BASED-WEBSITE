import React, { useEffect, useState } from "react";
import { ordersAPI } from "../services/api";

export default function CartPage({ 
  cart, 
  cartLoading, 
  onUpdateQty, 
  onRemove, 
  onBrowse, 
  isLoggedIn, 
  onLoginClick, 
  fetchCart, 
  showToast, 
  onNavigate 
}) {
  const [shipping, setShipping] = useState("");
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const handleCheckout = async () => {
    if (!shipping.trim()) { 
      showToast("Please enter a shipping address.", "error"); 
      return; 
    }
    
    setPlacing(true);

    try {
      // 1. Get Order ID using your specific ordersAPI
      const { data, error } = await ordersAPI.createRazorpay({ shipping_address: shipping });

      if (error || !data) {
        showToast(error || "Failed to initialize payment.", "error");
        setPlacing(false);
        return;
      }

      // 2. Open Razorpay Modal
      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        order_id: data.order_id,
        name: "ShopMe",
        description: "Order Checkout",
        handler: async function (response) {
          try {
            // 3. Send success details back to Django for verification
            const { data: verifyData, error: verifyError } = await ordersAPI.verifyRazorpay({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              shipping_address: shipping
            });

            if (verifyError) {
              throw new Error(verifyError);
            }

            if (verifyData && verifyData.status === "Payment Verified") {
              showToast("Payment Successful! 🎉", "success");
              fetchCart(); 
              onNavigate("orders"); 
            }
          } catch (err) {
            console.error("Verification failed:", err);
            showToast("Payment verification failed. Please contact support.", "error");
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: function() {
            setPlacing(false);
          }
        },
        theme: { color: "#1d4ed8" } 
      };

      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (error) {
      console.error("Checkout failed:", error);
      showToast("Something went wrong initializing the payment gateway.", "error");
      setPlacing(false);
    }
  };

  if (cartLoading) return (
    <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--color-text-secondary)" }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>⏳</div>Loading cart…
    </div>
  );

  if (!isLoggedIn) return (
    <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--color-background-primary)", borderRadius: 16 }}>
      <div style={{ fontSize: 56 }}>🔒</div>
      <p style={{ marginTop: 12 }}>Please sign in to view your cart</p>
      <button onClick={onLoginClick} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "10px 24px", cursor: "pointer", fontWeight: 600, marginTop: 12 }}>Sign In</button>
    </div>
  );

  if (!cart.items.length) return (
    <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--color-background-primary)", borderRadius: 16 }}>
      <div style={{ fontSize: 56 }}>🛒</div>
      <p style={{ color: "var(--color-text-secondary)", marginTop: 12 }}>Your cart is empty</p>
      <button onClick={onBrowse} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "10px 24px", cursor: "pointer", fontWeight: 600, marginTop: 12 }}>Browse Products</button>
    </div>
  );

  return (
    <div style={{ maxWidth: 740, margin: "0 auto" }}>
      <h2 style={{ fontWeight: 800, marginBottom: 24 }}>🛒 Your Cart</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
        {cart.items.map(item => (
          <div key={item.id} style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 12, padding: 16, display: "flex", alignItems: "center", gap: 16 }}>
            <span style={{ fontSize: 40 }}>{item.product.image_emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700 }}>{item.product.name}</div>
              <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>₹{Number(item.product.price).toLocaleString("en-IN")} each</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <button onClick={() => onUpdateQty(item.id, item.quantity - 1)} style={{ width: 28, height: 28, border: "1px solid var(--color-border-secondary)", borderRadius: 6, cursor: "pointer", background: "var(--color-background-secondary)", fontSize: 16 }}>−</button>
              <span style={{ fontWeight: 700, minWidth: 20, textAlign: "center" }}>{item.quantity}</span>
              <button onClick={() => onUpdateQty(item.id, item.quantity + 1)} style={{ width: 28, height: 28, border: "1px solid var(--color-border-secondary)", borderRadius: 6, cursor: "pointer", background: "var(--color-background-secondary)", fontSize: 16 }}>+</button>
            </div>
            <div style={{ fontWeight: 700, minWidth: 80, textAlign: "right", color: "#1d4ed8" }}>₹{Number(item.subtotal).toLocaleString("en-IN")}</div>
            <button onClick={() => onRemove(item.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#ef4444" }}>🗑️</button>
          </div>
        ))}
      </div>

      <div style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 12, padding: 20 }}>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>📍 Shipping Address</label>
          <textarea
            value={shipping}
            onChange={e => setShipping(e.target.value)}
            placeholder="Enter your full delivery address…"
            rows={3}
            style={{ width: "100%", padding: "10px 14px", border: "1.5px solid var(--color-border-secondary)", borderRadius: 8, fontSize: 13, boxSizing: "border-box", background: "var(--color-background-secondary)", color: "var(--color-text-primary)", resize: "vertical" }}
          />
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14, color: "var(--color-text-secondary)" }}>
          <span>Subtotal</span><span>₹{Number(cart.subtotal).toLocaleString("en-IN")}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14, color: cart.free_shipping ? "#059669" : "var(--color-text-secondary)" }}>
          <span>Shipping</span><span>{cart.free_shipping ? "FREE 🎉" : `₹${Number(cart.shipping_fee).toLocaleString("en-IN")}`}</span>
        </div>
        <div style={{ borderTop: "1px solid var(--color-border-tertiary)", paddingTop: 12, display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 18 }}>
          <span>Total</span><span style={{ color: "#1d4ed8" }}>₹{Number(cart.grand_total).toLocaleString("en-IN")}</span>
        </div>

        <button onClick={handleCheckout} disabled={placing} style={{ width: "100%", marginTop: 16, background: placing ? "#93c5fd" : "#1d4ed8", color: "#fff", border: "none", borderRadius: 10, padding: "14px", fontSize: 15, fontWeight: 700, cursor: placing ? "not-allowed" : "pointer" }}>
          {placing ? "Processing Payment…" : "Pay Now →"}
        </button>
      </div>
    </div>
  );
}