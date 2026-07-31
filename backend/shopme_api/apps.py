# =============================================================
#  ShopMe — App Configuration
# =============================================================

from django.apps import AppConfig


class ShopmeApiConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name               = "shopme_api"
    verbose_name       = "ShopMe API"
