# =============================================================
#  ShopMe — Database Models
#  User | Product | CartItem | Order | OrderItem | Wishlist
# =============================================================

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone


# ─────────────────────────────────────────────────────────────
#  Custom User Manager
# ─────────────────────────────────────────────────────────────
class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user  = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff",     True)
        extra_fields.setdefault("is_superuser", True)
        return self.create_user(email, password, **extra_fields)


# ─────────────────────────────────────────────────────────────
#  Custom User Model  (email-based login)
# ─────────────────────────────────────────────────────────────
class User(AbstractBaseUser, PermissionsMixin):
    email      = models.EmailField(unique=True)
    first_name = models.CharField(max_length=50, blank=True)
    last_name  = models.CharField(max_length=50, blank=True)
    phone      = models.CharField(max_length=15, blank=True)
    address    = models.TextField(blank=True)
    is_active  = models.BooleanField(default=True)
    is_staff   = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD  = "email"
    REQUIRED_FIELDS = ["first_name"]

    class Meta:
        db_table = "users"
        verbose_name = "User"

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()


# ─────────────────────────────────────────────────────────────
#  Product
# ─────────────────────────────────────────────────────────────
class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(unique=True)

    class Meta:
        db_table    = "categories"
        verbose_name_plural = "categories"

    def __str__(self):
        return self.name


class Product(models.Model):
    BADGE_CHOICES = [
        ("Best Seller", "Best Seller"),
        ("New",         "New"),
        ("Hot",         "Hot"),
        ("Sale",        "Sale"),
    ]

    name        = models.CharField(max_length=200)
    description = models.TextField()
    price       = models.DecimalField(max_digits=10, decimal_places=2)
    category    = models.ForeignKey(Category, on_delete=models.SET_NULL,
                                    null=True, related_name="products")
    image_emoji = models.CharField(max_length=10, default="📦")   # emoji placeholder
    image       = models.ImageField(upload_to="products/", null=True, blank=True)
    badge       = models.CharField(max_length=20, choices=BADGE_CHOICES,
                                   null=True, blank=True)
    rating      = models.DecimalField(max_digits=3, decimal_places=1, default=0)
    review_count= models.PositiveIntegerField(default=0)
    stock       = models.PositiveIntegerField(default=100)
    is_active   = models.BooleanField(default=True)
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    class Meta:
        db_table  = "products"
        ordering  = ["-created_at"]

    def __str__(self):
        return self.name


# ─────────────────────────────────────────────────────────────
#  Cart
# ─────────────────────────────────────────────────────────────
class CartItem(models.Model):
    user     = models.ForeignKey(User, on_delete=models.CASCADE, related_name="cart_items")
    product  = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "cart_items"
        unique_together = ("user", "product")   # one row per product per user

    def __str__(self):
        return f"{self.user.email} — {self.product.name} × {self.quantity}"

    @property
    def subtotal(self):
        return self.product.price * self.quantity


# ─────────────────────────────────────────────────────────────
#  Wishlist
# ─────────────────────────────────────────────────────────────
class WishlistItem(models.Model):
    user     = models.ForeignKey(User, on_delete=models.CASCADE, related_name="wishlist_items")
    product  = models.ForeignKey(Product, on_delete=models.CASCADE)
    added_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table        = "wishlist_items"
        unique_together = ("user", "product")

    def __str__(self):
        return f"{self.user.email} — {self.product.name}"


# ─────────────────────────────────────────────────────────────
#  Order
# ─────────────────────────────────────────────────────────────
class Order(models.Model):
    STATUS_CHOICES = [
        ("pending",    "Pending"),
        ("confirmed",  "Confirmed"),
        ("shipped",    "Shipped"),
        ("delivered",  "Delivered"),
        ("cancelled",  "Cancelled"),
    ]

    user            = models.ForeignKey(User, on_delete=models.CASCADE, related_name="orders")
    status          = models.CharField(max_length=20, choices=STATUS_CHOICES, default="pending")
    subtotal        = models.DecimalField(max_digits=10, decimal_places=2)
    shipping_fee    = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    grand_total     = models.DecimalField(max_digits=10, decimal_places=2)
    shipping_address= models.TextField()
    payment_method  = models.CharField(max_length=50, default="COD")
    razorpay_order_id   = models.CharField(max_length=255, blank=True, null=True)
    razorpay_payment_id = models.CharField(max_length=255, blank=True, null=True)
    created_at      = models.DateTimeField(auto_now_add=True)
    updated_at      = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "orders"
        ordering = ["-created_at"]

    def __str__(self):
        return f"Order #{self.id} — {self.user.email}"


class OrderItem(models.Model):
    order      = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product    = models.ForeignKey(Product, on_delete=models.SET_NULL, null=True)
    product_name = models.CharField(max_length=200)   # snapshot at order time
    price      = models.DecimalField(max_digits=10, decimal_places=2)
    quantity   = models.PositiveIntegerField()

    class Meta:
        db_table = "order_items"

    def __str__(self):
        return f"{self.product_name} × {self.quantity}"

    @property
    def subtotal(self):
        return self.price * self.quantity
