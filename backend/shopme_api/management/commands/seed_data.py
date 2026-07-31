# =============================================================
#  ShopMe — Seed Command
#  Usage: python manage.py seed_data
# =============================================================

from django.core.management.base import BaseCommand
from django.utils.text import slugify
from shopme_api.models import Category, Product


SEED_DATA = [
    {
        "category": "Electronics",
        "products": [
            {
                "name": "Wireless Headphones",
                "price": 7499,
                "description": "Premium sound quality with 40hr battery life and active noise cancellation.",
                "image_emoji": "🎧",
                "badge": "Best Seller",
                "rating": 4.5,
                "review_count": 128,
                "stock": 50,
            },
            {
                "name": "Smart Watch",
                "price": 16799,
                "description": "Health tracking, GPS, and 7-day battery. Works with Android & iOS.",
                "image_emoji": "⌚",
                "badge": "Hot",
                "rating": 4.8,
                "review_count": 213,
                "stock": 35,
            },
        ],
    },
    {
        "category": "Footwear",
        "products": [
            {
                "name": "Running Sneakers",
                "price": 10499,
                "description": "Lightweight mesh design with responsive cushioning for maximum comfort.",
                "image_emoji": "👟",
                "badge": "New",
                "rating": 4.7,
                "review_count": 94,
                "stock": 60,
            },
        ],
    },
    {
        "category": "Accessories",
        "products": [
            {
                "name": "Leather Wallet",
                "price": 3349,
                "description": "Genuine leather with RFID blocking protection. Slim design.",
                "image_emoji": "👜",
                "badge": None,
                "rating": 4.3,
                "review_count": 67,
                "stock": 100,
            },
            {
                "name": "Sunglasses",
                "price": 5049,
                "description": "UV400 polarized lenses with a lightweight titanium frame.",
                "image_emoji": "🕶️",
                "badge": None,
                "rating": 4.2,
                "review_count": 41,
                "stock": 80,
            },
            {
                "name": "Backpack",
                "price": 5899,
                "description": "30L capacity with USB charging port and anti-theft pocket.",
                "image_emoji": "🎒",
                "badge": "New",
                "rating": 4.5,
                "review_count": 88,
                "stock": 45,
            },
        ],
    },
    {
        "category": "Sports",
        "products": [
            {
                "name": "Yoga Mat",
                "price": 2949,
                "description": "Non-slip surface, 6mm thickness, eco-friendly TPE material.",
                "image_emoji": "🧘",
                "badge": None,
                "rating": 4.4,
                "review_count": 55,
                "stock": 120,
            },
        ],
    },
    {
        "category": "Kitchen",
        "products": [
            {
                "name": "Coffee Maker",
                "price": 6749,
                "description": "Brew 12 cups with programmable timer and keep-warm plate.",
                "image_emoji": "☕",
                "badge": "Sale",
                "rating": 4.6,
                "review_count": 182,
                "stock": 40,
            },
        ],
    },
]


class Command(BaseCommand):
    help = "Seed the database with sample categories and products"

    def handle(self, *args, **kwargs):
        self.stdout.write("🌱  Seeding database...")

        created_products = 0
        for entry in SEED_DATA:
            cat, _ = Category.objects.get_or_create(
                name=entry["category"],
                defaults={"slug": slugify(entry["category"])},
            )

            for p in entry["products"]:
                _, created = Product.objects.get_or_create(
                    name=p["name"],
                    defaults={
                        "category":     cat,
                        "price":        p["price"],
                        "description":  p["description"],
                        "image_emoji":  p["image_emoji"],
                        "badge":        p.get("badge"),
                        "rating":       p["rating"],
                        "review_count": p["review_count"],
                        "stock":        p["stock"],
                    },
                )
                if created:
                    created_products += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"✅  Done! {created_products} new products seeded."
            )
        )
