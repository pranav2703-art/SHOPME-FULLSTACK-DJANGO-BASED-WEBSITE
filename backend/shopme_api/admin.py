# =============================================================
#  ShopMe — Django Admin Configuration
# =============================================================

from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Category, Product, CartItem, WishlistItem, Order, OrderItem


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display    = ["email", "first_name", "last_name", "is_staff", "created_at"]
    list_filter     = ["is_staff", "is_superuser", "is_active"]
    search_fields   = ["email", "first_name", "last_name"]
    ordering        = ["-created_at"]
    fieldsets = (
        (None,           {"fields": ("email", "password")}),
        ("Personal Info",{"fields": ("first_name", "last_name", "phone", "address")}),
        ("Permissions",  {"fields": ("is_active", "is_staff", "is_superuser")}),
    )
    add_fieldsets = (
        (None, {"classes": ("wide",),
                "fields":  ("email", "first_name", "password1", "password2")}),
    )


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', )


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'price', 'stock', 'category')
    search_fields = ('name', 'description')
    list_filter = ('category',)



@admin.register(WishlistItem)
class WishlistItemAdmin(admin.ModelAdmin):
    list_display = ["user", "product", "added_at"]


class OrderItemInline(admin.TabularInline):
    model  = OrderItem
    extra  = 0
    readonly_fields = ["product_name", "price", "quantity"]


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display  = ["id", "user", "status", "grand_total", "created_at"]
    list_filter   = ["status"]
    search_fields = ["user__email"]
    inlines       = [OrderItemInline]
