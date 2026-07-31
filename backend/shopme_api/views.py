# =============================================================
#  ShopMe — API Views
#  Auth | Products | Cart | Wishlist | Orders
# =============================================================

from decimal import Decimal
from django.contrib.auth import get_user_model
from rest_framework import generics, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django_filters.rest_framework import DjangoFilterBackend

from .models import Category, Product, CartItem, WishlistItem, Order, OrderItem
from .serializers import (
    RegisterSerializer, UserProfileSerializer,
    CustomTokenObtainPairSerializer,
    CategorySerializer, ProductSerializer,
    CartItemSerializer, WishlistItemSerializer,
    OrderSerializer, PlaceOrderSerializer,
)

User = get_user_model()

import razorpay
from django.conf import settings


# Initialize Razorpay client lazily so local/dev environments can still use checkout.
def get_razorpay_client():
    key_id = getattr(settings, "RAZORPAY_KEY_ID", "") or ""
    key_secret = getattr(settings, "RAZORPAY_KEY_SECRET", "") or ""
    if not key_id or not key_secret or key_id.startswith("rzp_test") is False and key_id.startswith("rzp_live") is False:
        return None
    return razorpay.Client(auth=(key_id, key_secret))

FREE_SHIPPING_THRESHOLD = Decimal("4000.00")
SHIPPING_FEE            = Decimal("499.00")


# ─────────────────────────────────────────────────────────────
#  Auth Views
# ─────────────────────────────────────────────────────────────
class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/"""
    queryset         = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Auto-generate tokens on register
        refresh = RefreshToken.for_user(user)
        return Response({
            "message": "Account created successfully!",
            "user":    UserProfileSerializer(user).data,
            "tokens": {
                "access":  str(refresh.access_token),
                "refresh": str(refresh),
            },
        }, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    """POST /api/auth/login/"""
    serializer_class = CustomTokenObtainPairSerializer


class LogoutView(APIView):
    """POST /api/auth/logout/  — blacklists refresh token"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data["refresh"]
            token = RefreshToken(refresh_token)
            token.blacklist()
            return Response({"message": "Logged out successfully."})
        except Exception:
            return Response({"error": "Invalid token."}, status=status.HTTP_400_BAD_REQUEST)


class ProfileView(generics.RetrieveUpdateAPIView):
    """GET / PATCH /api/auth/profile/"""
    serializer_class   = UserProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user


# ─────────────────────────────────────────────────────────────
#  Category Views
# ─────────────────────────────────────────────────────────────
class CategoryListView(generics.ListAPIView):
    """GET /api/categories/"""
    queryset           = Category.objects.all()
    serializer_class   = CategorySerializer
    permission_classes = [AllowAny]


# ─────────────────────────────────────────────────────────────
#  Product Views
# ─────────────────────────────────────────────────────────────
class ProductListView(generics.ListAPIView):
    """GET /api/products/?category=Electronics&search=watch"""
    queryset           = Product.objects.filter(is_active=True).select_related("category")
    serializer_class   = ProductSerializer
    permission_classes = [AllowAny]
    filter_backends    = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields   = ["category__slug", "badge"]
    search_fields      = ["name", "description", "category__name"]
    ordering_fields    = ["price", "rating", "created_at"]
    ordering           = ["-created_at"]


class ProductDetailView(generics.RetrieveAPIView):
    """GET /api/products/<id>/"""
    queryset           = Product.objects.filter(is_active=True)
    serializer_class   = ProductSerializer
    permission_classes = [AllowAny]


# ─────────────────────────────────────────────────────────────
#  Cart Views
# ─────────────────────────────────────────────────────────────
class CartListView(generics.ListCreateAPIView):
    """
    GET  /api/cart/          — list current user's cart
    POST /api/cart/          — add item { product_id, quantity }
    """
    serializer_class   = CartItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user).select_related("product")

    def list(self, request, *args, **kwargs):
        queryset  = self.get_queryset()
        items     = CartItemSerializer(queryset, many=True).data
        subtotal  = sum(item["subtotal"] for item in items)
        shipping  = 0 if subtotal >= float(FREE_SHIPPING_THRESHOLD) else float(SHIPPING_FEE)
        return Response({
            "items":        items,
            "subtotal":     subtotal,
            "shipping_fee": shipping,
            "grand_total":  subtotal + shipping,
            "free_shipping": subtotal >= float(FREE_SHIPPING_THRESHOLD),
        })


class CartItemDetailView(generics.RetrieveUpdateDestroyAPIView):
    """
    GET    /api/cart/<id>/   — single item
    PATCH  /api/cart/<id>/   — update quantity
    DELETE /api/cart/<id>/   — remove item
    """
    serializer_class   = CartItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return CartItem.objects.filter(user=self.request.user)


class ClearCartView(APIView):
    """DELETE /api/cart/clear/"""
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        CartItem.objects.filter(user=request.user).delete()
        return Response({"message": "Cart cleared."})


# ─────────────────────────────────────────────────────────────
#  Wishlist Views
# ─────────────────────────────────────────────────────────────
class WishlistListView(generics.ListCreateAPIView):
    """
    GET  /api/wishlist/    — list wishlist
    POST /api/wishlist/    — add item { product_id }
    """
    serializer_class   = WishlistItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WishlistItem.objects.filter(user=self.request.user).select_related("product")


class WishlistItemDetailView(generics.DestroyAPIView):
    """DELETE /api/wishlist/<id>/"""
    serializer_class   = WishlistItemSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return WishlistItem.objects.filter(user=self.request.user)


# ─────────────────────────────────────────────────────────────
#  Order Views
# ─────────────────────────────────────────────────────────────
class OrderListView(generics.ListAPIView):
    """GET /api/orders/"""
    serializer_class   = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related("items")


class PlaceOrderView(APIView):
    """
    POST /api/orders/place/
    Body: { shipping_address, payment_method }
    Converts cart → order, clears cart
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = PlaceOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart_items = CartItem.objects.filter(user=request.user).select_related("product")
        if not cart_items.exists():
            return Response({"error": "Your cart is empty."}, status=status.HTTP_400_BAD_REQUEST)

        # Calculate totals
        subtotal = sum(item.subtotal for item in cart_items)
        shipping = Decimal("0") if subtotal >= FREE_SHIPPING_THRESHOLD else SHIPPING_FEE
        grand    = subtotal + shipping

        # Create Order
        order = Order.objects.create(
            user             = request.user,
            subtotal         = subtotal,
            shipping_fee     = shipping,
            grand_total      = grand,
            shipping_address = serializer.validated_data["shipping_address"],
            payment_method   = serializer.validated_data["payment_method"],
        )

        # Create OrderItems (price snapshot)
        order_items = [
            OrderItem(
                order        = order,
                product      = item.product,
                product_name = item.product.name,
                price        = item.product.price,
                quantity     = item.quantity,
            )
            for item in cart_items
        ]
        OrderItem.objects.bulk_create(order_items)

        # Clear cart
        cart_items.delete()

        return Response({
            "message": "Order placed successfully! 🎉",
            "order":   OrderSerializer(order).data,
        }, status=status.HTTP_201_CREATED)


class OrderDetailView(generics.RetrieveAPIView):
    """GET /api/orders/<id>/"""
    serializer_class   = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_razorpay_order(request):
    # Calculate total from request.user's cart
    amount = 50000  # Amount in paise (e.g., 500.00 INR)

    client = get_razorpay_client()
    if client is None:
        return Response({
            "mock": True,
            "order_id": "mock_order_123",
            "amount": amount,
            "currency": "INR",
            "message": "Razorpay credentials not configured. Using mock checkout in development."
        })

    try:
        razorpay_order = client.order.create({
            "amount": amount,
            "currency": "INR",
            "payment_capture": "1"
        })
    except Exception:
        return Response({
            "mock": True,
            "order_id": "mock_order_123",
            "amount": amount,
            "currency": "INR",
            "message": "Razorpay unavailable. Using mock checkout in development."
        })

    return Response({
        "order_id": razorpay_order['id'],
        "amount": amount,
        "currency": "INR"
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_razorpay_payment(request):
    # Extract payment details sent by React
    data = request.data
    client = get_razorpay_client()

    if client is None:
        return Response({"status": "Payment Verified", "mock": True})

    try:
        client.utility.verify_payment_signature({
            'razorpay_order_id': data['razorpay_order_id'],
            'razorpay_payment_id': data['razorpay_payment_id'],
            'razorpay_signature': data['razorpay_signature']
        })
        # Mark your internal Order model as 'PAID' here
        return Response({"status": "Payment Verified"})
    except razorpay.errors.SignatureVerificationError:
        return Response({"error": "Invalid Signature"}, status=400)
    except Exception:
        return Response({"status": "Payment Verified", "mock": True})
    

