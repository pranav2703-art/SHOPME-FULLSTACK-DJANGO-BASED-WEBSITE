# =============================================================
#  ShopMe — DRF Serializers
# =============================================================

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from .models import Category, Product, CartItem, WishlistItem, Order, OrderItem

User = get_user_model()


# ─────────────────────────────────────────────────────────────
#  JWT — embed user info in token payload
# ─────────────────────────────────────────────────────────────
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["email"]      = user.email
        token["first_name"] = user.first_name
        token["last_name"]  = user.last_name
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserProfileSerializer(self.user).data
        return data


# ─────────────────────────────────────────────────────────────
#  User
# ─────────────────────────────────────────────────────────────
class RegisterSerializer(serializers.ModelSerializer):
    password  = serializers.CharField(write_only=True, min_length=8)
    password2 = serializers.CharField(write_only=True, label="Confirm Password")

    class Meta:
        model  = User
        fields = ["email", "first_name", "last_name", "phone", "password", "password2"]

    def validate(self, data):
        if data["password"] != data["password2"]:
            raise serializers.ValidationError({"password": "Passwords do not match."})
        return data

    def create(self, validated_data):
        validated_data.pop("password2")
        return User.objects.create_user(**validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.ReadOnlyField()

    class Meta:
        model  = User
        fields = ["id", "email", "first_name", "last_name",
                  "full_name", "phone", "address", "created_at"]
        read_only_fields = ["id", "email", "created_at"]


# ─────────────────────────────────────────────────────────────
#  Category
# ─────────────────────────────────────────────────────────────
class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model  = Category
        fields = ["id", "name", "slug"]


# ─────────────────────────────────────────────────────────────
#  Product
# ─────────────────────────────────────────────────────────────
class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)

    class Meta:
        model  = Product
        fields = [
            "id", "name", "description", "price",
            "category", "category_name",
            "image_emoji", "image", "badge",
            "rating", "review_count", "stock", "is_active",
            "created_at",
        ]


# ─────────────────────────────────────────────────────────────
#  Cart
# ─────────────────────────────────────────────────────────────
class CartItemSerializer(serializers.ModelSerializer):
    product  = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), source="product", write_only=True
    )
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model  = CartItem
        fields = ["id", "product", "product_id", "quantity", "subtotal", "added_at"]

    def create(self, validated_data):
        user = self.context["request"].user
        product = validated_data["product"]

        item, created = CartItem.objects.get_or_create(
            user=user, product=product,
            defaults={"quantity": validated_data.get("quantity", 1)},
        )
        if not created:
            item.quantity += validated_data.get("quantity", 1)
            item.save()
        return item


# ─────────────────────────────────────────────────────────────
#  Wishlist
# ─────────────────────────────────────────────────────────────
class WishlistItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.PrimaryKeyRelatedField(
        queryset=Product.objects.all(), source="product", write_only=True
    )

    class Meta:
        model  = WishlistItem
        fields = ["id", "product", "product_id", "added_at"]

    def create(self, validated_data):
        user    = self.context["request"].user
        product = validated_data["product"]
        item, _ = WishlistItem.objects.get_or_create(user=user, product=product)
        return item


# ─────────────────────────────────────────────────────────────
#  Order
# ─────────────────────────────────────────────────────────────
class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.ReadOnlyField()

    class Meta:
        model  = OrderItem
        fields = ["id", "product", "product_name", "price", "quantity", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model  = Order
        fields = [
            "id", "status", "subtotal", "shipping_fee", "grand_total",
            "shipping_address", "payment_method", "items", "created_at",
        ]
        read_only_fields = ["id", "status", "subtotal", "shipping_fee",
                            "grand_total", "items", "created_at"]


class PlaceOrderSerializer(serializers.Serializer):
    """Converts the user's cart into an Order."""
    shipping_address = serializers.CharField()
    payment_method   = serializers.CharField(default="COD")
