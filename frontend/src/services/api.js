// =============================================================
//  ShopMe — API Service
//  Centralised Axios-based HTTP client for the Django backend
// =============================================================

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/api";

// ── Token helpers ─────────────────────────────────────────────
export const getAccessToken  = () => localStorage.getItem("access_token");
export const getRefreshToken = () => localStorage.getItem("refresh_token");
export const setTokens = (access, refresh) => {
  localStorage.setItem("access_token",  access);
  localStorage.setItem("refresh_token", refresh);
};
export const clearTokens = () => {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
};

// ── Core fetch wrapper with JWT + auto-refresh ────────────────
async function apiFetch(endpoint, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  const token   = getAccessToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  // If access token expired, try refresh
  if (response.status === 401) {
    const refreshed = await tryRefreshToken();
    if (refreshed) {
      headers["Authorization"] = `Bearer ${getAccessToken()}`;
      response = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
    } else {
      clearTokens();
      window.location.href = "/";   // force re-login
      return null;
    }
  }

  return response;
}

async function tryRefreshToken() {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res  = await fetch(`${BASE_URL}/auth/token/refresh/`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    setTokens(data.access, data.refresh || refresh);
    return true;
  } catch {
    return false;
  }
}

async function handleResponse(res) {
  if (!res) return { error: "Network error" };
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { error: data.detail || data.error || JSON.stringify(data) };
  return { data };
}

// =============================================================
//  Auth API
// =============================================================
export const authAPI = {
  register: async (payload) => {
    const res = await fetch(`${BASE_URL}/auth/register/`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(payload),
    });
    return handleResponse(res);
  },

  login: async (email, password) => {
    const res = await fetch(`${BASE_URL}/auth/login/`, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ email, password }),
    });
    const result = await handleResponse(res);
    if (result.data) {
      setTokens(result.data.access, result.data.refresh);
    }
    return result;
  },

  logout: async () => {
    const refresh = getRefreshToken();
    await apiFetch("/auth/logout/", {
      method: "POST",
      body:   JSON.stringify({ refresh }),
    });
    clearTokens();
  },

  getProfile: async () => {
    const res = await apiFetch("/auth/profile/");
    return handleResponse(res);
  },

  updateProfile: async (payload) => {
    const res = await apiFetch("/auth/profile/", {
      method: "PATCH",
      body:   JSON.stringify(payload),
    });
    return handleResponse(res);
  },
};

// =============================================================
//  Products API
// =============================================================
export const productsAPI = {
  list: async (params = {}) => {
    const qs  = new URLSearchParams(params).toString();
    const res = await apiFetch(`/products/${qs ? "?" + qs : ""}`);
    return handleResponse(res);
  },

  detail: async (id) => {
    const res = await apiFetch(`/products/${id}/`);
    return handleResponse(res);
  },

  categories: async () => {
    const res = await apiFetch("/categories/");
    return handleResponse(res);
  },
};

// =============================================================
//  Cart API
// =============================================================
export const cartAPI = {
  get: async () => {
    const res = await apiFetch("/cart/");
    return handleResponse(res);
  },

  add: async (productId, quantity = 1) => {
    const res = await apiFetch("/cart/", {
      method: "POST",
      body:   JSON.stringify({ product_id: productId, quantity }),
    });
    return handleResponse(res);
  },

  update: async (itemId, quantity) => {
    const res = await apiFetch(`/cart/${itemId}/`, {
      method: "PATCH",
      body:   JSON.stringify({ quantity }),
    });
    return handleResponse(res);
  },

  remove: async (itemId) => {
    const res = await apiFetch(`/cart/${itemId}/`, { method: "DELETE" });
    if (res?.status === 204) return { data: null };
    return handleResponse(res);
  },

  clear: async () => {
    const res = await apiFetch("/cart/clear/", { method: "DELETE" });
    return handleResponse(res);
  },
};

// =============================================================
//  Wishlist API
// =============================================================
export const wishlistAPI = {
  get: async () => {
    const res = await apiFetch("/wishlist/");
    return handleResponse(res);
  },

  add: async (productId) => {
    const res = await apiFetch("/wishlist/", {
      method: "POST",
      body:   JSON.stringify({ product_id: productId }),
    });
    return handleResponse(res);
  },

  remove: async (itemId) => {
    const res = await apiFetch(`/wishlist/${itemId}/`, { method: "DELETE" });
    if (res?.status === 204) return { data: null };
    return handleResponse(res);
  },
};

// =============================================================
//  Orders API
// =============================================================
export const ordersAPI = {
  list: async () => {
    const res = await apiFetch("/orders/");
    return handleResponse(res);
  },

  place: async (shippingAddress, paymentMethod = "COD") => {
    const res = await apiFetch("/orders/place/", {
      method: "POST",
      body:   JSON.stringify({
        shipping_address: shippingAddress,
        payment_method:   paymentMethod,
      }),
    });
    return handleResponse(res);
  },

  detail: async (id) => {
    const res = await apiFetch(`/orders/${id}/`);
    return handleResponse(res);
  },
  createRazorpay: async (data) => {
        // Use whatever custom fetch wrapper you are already using in this file
        // Here is an example of what it likely looks like:
        return await apiFetch('/orders/create-razorpay/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    verifyRazorpay: async (data) => {
        return await apiFetch('/orders/verify-razorpay/', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }
};

