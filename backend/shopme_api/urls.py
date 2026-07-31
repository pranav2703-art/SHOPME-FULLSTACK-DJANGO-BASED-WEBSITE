# =============================================================
#  ShopMe — API URL Patterns
# =============================================================

from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    # Auth
    RegisterView, LoginView, LogoutView, ProfileView,
    # Products
    CategoryListView, ProductListView, ProductDetailView,
    # Cart
    CartListView, CartItemDetailView, ClearCartView,
    # Wishlist
    WishlistListView, WishlistItemDetailView,
    # Orders
    OrderListView, OrderDetailView, PlaceOrderView,
    create_razorpay_order, verify_razorpay_payment,
)

urlpatterns = [

    # ── Auth ──────────────────────────────────────────────────
    path("auth/register/",      RegisterView.as_view(),      name="register"),
    path("auth/login/",         LoginView.as_view(),         name="login"),
    path("auth/logout/",        LogoutView.as_view(),        name="logout"),
    path("auth/token/refresh/", TokenRefreshView.as_view(),  name="token-refresh"),
    path("auth/profile/",       ProfileView.as_view(),       name="profile"),

    # ── Products ──────────────────────────────────────────────
    path("categories/",         CategoryListView.as_view(),  name="categories"),
    path("products/",           ProductListView.as_view(),   name="products"),
    path("products/<int:pk>/",  ProductDetailView.as_view(), name="product-detail"),

    # ── Cart ──────────────────────────────────────────────────
    path("cart/",               CartListView.as_view(),      name="cart"),
    path("cart/clear/",         ClearCartView.as_view(),     name="cart-clear"),
    path("cart/<int:pk>/",      CartItemDetailView.as_view(),name="cart-item"),

    # ── Wishlist ──────────────────────────────────────────────
    path("wishlist/",           WishlistListView.as_view(),  name="wishlist"),
    path("wishlist/<int:pk>/",  WishlistItemDetailView.as_view(), name="wishlist-item"),

    # ── Orders ────────────────────────────────────────────────
    path("orders/",             OrderListView.as_view(),     name="orders"),
    path("orders/place/",       PlaceOrderView.as_view(),    name="order-place"),
    path("orders/<int:pk>/",    OrderDetailView.as_view(),   name="order-detail"),
    path("orders/create-razorpay/", create_razorpay_order, name="create-razorpay"),
    path("orders/verify-razorpay/", verify_razorpay_payment, name="verify-razorpay"),
]
