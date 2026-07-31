# =============================================================
#  ShopMe — Initial Migration
#  Generated for: User, Category, Product, CartItem,
#                 WishlistItem, Order, OrderItem
# =============================================================

from django.db import migrations, models
import django.db.models.deletion
import django.utils.timezone


class Migration(migrations.Migration):

    initial = True

    dependencies = [
        ("auth", "0012_alter_user_first_name_max_length"),
    ]

    operations = [

        # ── User ──────────────────────────────────────────────
        migrations.CreateModel(
            name="User",
            fields=[
                ("id",          models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("password",    models.CharField(max_length=128, verbose_name="password")),
                ("last_login",  models.DateTimeField(blank=True, null=True, verbose_name="last login")),
                ("is_superuser",models.BooleanField(default=False)),
                ("email",       models.EmailField(max_length=254, unique=True)),
                ("first_name",  models.CharField(blank=True, max_length=50)),
                ("last_name",   models.CharField(blank=True, max_length=50)),
                ("phone",       models.CharField(blank=True, max_length=15)),
                ("address",     models.TextField(blank=True)),
                ("is_active",   models.BooleanField(default=True)),
                ("is_staff",    models.BooleanField(default=False)),
                ("created_at",  models.DateTimeField(default=django.utils.timezone.now)),
                ("groups",      models.ManyToManyField(blank=True, related_name="user_set", related_query_name="user", to="auth.group", verbose_name="groups")),
                ("user_permissions", models.ManyToManyField(blank=True, related_name="user_set", related_query_name="user", to="auth.permission", verbose_name="user permissions")),
            ],
            options={"db_table": "users", "verbose_name": "User"},
        ),

        # ── Category ──────────────────────────────────────────
        migrations.CreateModel(
            name="Category",
            fields=[
                ("id",   models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=100, unique=True)),
                ("slug", models.SlugField(unique=True)),
            ],
            options={"db_table": "categories", "verbose_name_plural": "categories"},
        ),

        # ── Product ───────────────────────────────────────────
        migrations.CreateModel(
            name="Product",
            fields=[
                ("id",           models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name",         models.CharField(max_length=200)),
                ("description",  models.TextField()),
                ("price",        models.DecimalField(decimal_places=2, max_digits=10)),
                ("image_emoji",  models.CharField(default="📦", max_length=10)),
                ("image",        models.ImageField(blank=True, null=True, upload_to="products/")),
                ("badge",        models.CharField(blank=True, choices=[("Best Seller","Best Seller"),("New","New"),("Hot","Hot"),("Sale","Sale")], max_length=20, null=True)),
                ("rating",       models.DecimalField(decimal_places=1, default=0, max_digits=3)),
                ("review_count", models.PositiveIntegerField(default=0)),
                ("stock",        models.PositiveIntegerField(default=100)),
                ("is_active",    models.BooleanField(default=True)),
                ("created_at",   models.DateTimeField(auto_now_add=True)),
                ("updated_at",   models.DateTimeField(auto_now=True)),
                ("category",     models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, related_name="products", to="shopme_api.category")),
            ],
            options={"db_table": "products", "ordering": ["-created_at"]},
        ),

        # ── CartItem ──────────────────────────────────────────
        migrations.CreateModel(
            name="CartItem",
            fields=[
                ("id",       models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("quantity", models.PositiveIntegerField(default=1)),
                ("added_at", models.DateTimeField(auto_now_add=True)),
                ("product",  models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to="shopme_api.product")),
                ("user",     models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="cart_items", to="shopme_api.user")),
            ],
            options={"db_table": "cart_items"},
        ),
        migrations.AddConstraint(
            model_name="cartitem",
            constraint=models.UniqueConstraint(fields=["user", "product"], name="unique_cart_item"),
        ),

        # ── WishlistItem ──────────────────────────────────────
        migrations.CreateModel(
            name="WishlistItem",
            fields=[
                ("id",       models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("added_at", models.DateTimeField(auto_now_add=True)),
                ("product",  models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, to="shopme_api.product")),
                ("user",     models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="wishlist_items", to="shopme_api.user")),
            ],
            options={"db_table": "wishlist_items"},
        ),
        migrations.AddConstraint(
            model_name="wishlistitem",
            constraint=models.UniqueConstraint(fields=["user", "product"], name="unique_wishlist_item"),
        ),

        # ── Order ─────────────────────────────────────────────
        migrations.CreateModel(
            name="Order",
            fields=[
                ("id",               models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("status",           models.CharField(choices=[("pending","Pending"),("confirmed","Confirmed"),("shipped","Shipped"),("delivered","Delivered"),("cancelled","Cancelled")], default="pending", max_length=20)),
                ("subtotal",         models.DecimalField(decimal_places=2, max_digits=10)),
                ("shipping_fee",     models.DecimalField(decimal_places=2, default=0, max_digits=10)),
                ("grand_total",      models.DecimalField(decimal_places=2, max_digits=10)),
                ("shipping_address", models.TextField()),
                ("payment_method",   models.CharField(default="COD", max_length=50)),
                ("created_at",       models.DateTimeField(auto_now_add=True)),
                ("updated_at",       models.DateTimeField(auto_now=True)),
                ("user",             models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="orders", to="shopme_api.user")),
            ],
            options={"db_table": "orders", "ordering": ["-created_at"]},
        ),

        # ── OrderItem ─────────────────────────────────────────
        migrations.CreateModel(
            name="OrderItem",
            fields=[
                ("id",           models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("product_name", models.CharField(max_length=200)),
                ("price",        models.DecimalField(decimal_places=2, max_digits=10)),
                ("quantity",     models.PositiveIntegerField()),
                ("order",        models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="items", to="shopme_api.order")),
                ("product",      models.ForeignKey(null=True, on_delete=django.db.models.deletion.SET_NULL, to="shopme_api.product")),
            ],
            options={"db_table": "order_items"},
        ),

        # ── Token Blacklist tables (simplejwt) ────────────────
        migrations.CreateModel(
            name="BlacklistedToken",
            fields=[
                ("id",         models.BigAutoField(auto_created=True, primary_key=True)),
            ],
            options={"abstract": False},
        ),
    ]
