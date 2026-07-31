// =============================================================
//  ShopMe — OrdersPage  (real orders from Django)
// =============================================================

import React, { useEffect, useState } from "react";
import { ordersAPI } from "../services/api";

const STATUS_COLORS = {
  pending:   { bg: "#fef9c3", text: "#854d0e" },
  confirmed: { bg: "#dbeafe", text: "#1e40af" },
  shipped:   { bg: "#e0f2fe", text: "#0369a1" },
  delivered: { bg: "#dcfce7", text: "#166534" },
  cancelled: { bg: "#fee2e2", text: "#991b1b" },
};

export default function OrdersPage({ isLoggedIn, onLoginClick, onBrowse }) {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { setLoading(false); return; }
    ordersAPI.list().then(({ data }) => {
      if (data) setOrders(data.results || data);
      setLoading(false);
    });
  }, [isLoggedIn]);

  if (!isLoggedIn) return (
    <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--color-background-primary)", borderRadius: 16 }}>
      <div style={{ fontSize: 56 }}>🔒</div>
      <p style={{ marginTop: 12 }}>Please sign in to view your orders</p>
      <button onClick={onLoginClick} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "10px 24px", cursor: "pointer", fontWeight: 600, marginTop: 12 }}>Sign In</button>
    </div>
  );

  if (loading) return (
    <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--color-text-secondary)" }}>
      <div style={{ fontSize: 36, marginBottom: 12 }}>⏳</div>Loading orders…
    </div>
  );

  if (!orders.length) return (
    <div style={{ textAlign: "center", padding: "60px 20px", background: "var(--color-background-primary)", borderRadius: 16 }}>
      <div style={{ fontSize: 56 }}>📦</div>
      <p style={{ color: "var(--color-text-secondary)", marginTop: 12 }}>No orders yet</p>
      <button onClick={onBrowse} style={{ background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 20, padding: "10px 24px", cursor: "pointer", fontWeight: 600, marginTop: 12 }}>Start Shopping</button>
    </div>
  );

  return (
    <div>
      <h2 style={{ fontWeight: 800, marginBottom: 24 }}>📦 My Orders</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {orders.map(order => {
          const sc = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
          return (
            <div key={order.id} style={{ background: "var(--color-background-primary)", border: "1px solid var(--color-border-tertiary)", borderRadius: 14, padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>Order #{order.id}</div>
                  <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginTop: 2 }}>
                    {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </div>
                </div>
                <span style={{ background: sc.bg, color: sc.text, fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 20, textTransform: "capitalize" }}>
                  {order.status}
                </span>
              </div>

              {/* Order Items */}
              <div style={{ borderTop: "1px solid var(--color-border-tertiary)", paddingTop: 12, marginBottom: 12 }}>
                {order.items.map(item => (
                  <div key={item.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
                    <span>{item.product_name} × {item.quantity}</span>
                    <span style={{ fontWeight: 600 }}>₹{Number(item.subtotal).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "10px 14px", display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
                  Shipping: {Number(order.shipping_fee) === 0 ? "FREE" : `₹${Number(order.shipping_fee).toLocaleString("en-IN")}`}
                </div>
                <div style={{ fontWeight: 800, color: "#1d4ed8" }}>
                  Total: ₹{Number(order.grand_total).toLocaleString("en-IN")}
                </div>
              </div>

              <div style={{ marginTop: 10, fontSize: 12, color: "var(--color-text-secondary)" }}>
                📍 {order.shipping_address}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
