# =============================================================
#  ShopMe — API Tests
#  Run: python manage.py test
# =============================================================

from django.test import TestCase, override_settings
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status
from .models import Category, Product

User = get_user_model()


class AuthTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.register_url = "/api/auth/register/"
        self.login_url    = "/api/auth/login/"

    def test_register_success(self):
        res = self.client.post(self.register_url, {
            "email":      "test@shopme.com",
            "first_name": "Test",
            "password":   "testpass123",
            "password2":  "testpass123",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertIn("tokens", res.data)

    def test_register_password_mismatch(self):
        res = self.client.post(self.register_url, {
            "email":      "test2@shopme.com",
            "first_name": "Test",
            "password":   "testpass123",
            "password2":  "wrongpass",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        User.objects.create_user(email="login@shopme.com", password="testpass123", first_name="Login")
        res = self.client.post(self.login_url, {
            "email":    "login@shopme.com",
            "password": "testpass123",
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)

    def test_login_wrong_password(self):
        User.objects.create_user(email="wrong@shopme.com", password="correct", first_name="W")
        res = self.client.post(self.login_url, {
            "email": "wrong@shopme.com", "password": "incorrect"
        }, format="json")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)


class ProductTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        cat = Category.objects.create(name="Electronics", slug="electronics")
        Product.objects.create(
            name="Test Headphones", price=7499,
            description="Great sound", category=cat,
            image_emoji="🎧", rating=4.5, review_count=10, stock=50,
        )

    def test_list_products(self):
        res = self.client.get("/api/products/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_search_products(self):
        res = self.client.get("/api/products/?search=headphones")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_list_categories(self):
        res = self.client.get("/api/categories/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)


class CartTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email="cart@shopme.com", password="pass123", first_name="Cart")
        cat = Category.objects.create(name="Electronics", slug="electronics")
        self.product = Product.objects.create(
            name="Watch", price=16799, description="Smart", category=cat,
            image_emoji="⌚", rating=4.8, review_count=50, stock=30,
        )
        # Login and get token
        res = self.client.post("/api/auth/login/", {"email": "cart@shopme.com", "password": "pass123"}, format="json")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")

    def test_cart_requires_auth(self):
        self.client.credentials()   # clear token
        res = self.client.get("/api/cart/")
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_add_to_cart(self):
        res = self.client.post("/api/cart/", {"product_id": self.product.id, "quantity": 1}, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_get_cart(self):
        self.client.post("/api/cart/", {"product_id": self.product.id, "quantity": 1}, format="json")
        res = self.client.get("/api/cart/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn("items", res.data)
        self.assertIn("grand_total", res.data)


class RazorpayPaymentTests(TestCase):

    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email="pay@shopme.com", password="pass123", first_name="Pay")
        self.client.force_authenticate(user=self.user)
        cat = Category.objects.create(name="Electronics", slug="electronics")
        self.product = Product.objects.create(
            name="Phone", price=19999, description="Great phone", category=cat,
            image_emoji="📱", rating=4.7, review_count=20, stock=20,
        )
        self.client.post("/api/cart/", {"product_id": self.product.id, "quantity": 1}, format="json")

    @override_settings(RAZORPAY_KEY_ID="", RAZORPAY_KEY_SECRET="")
    def test_create_razorpay_order_uses_mock_when_credentials_missing(self):
        res = self.client.post("/api/orders/create-razorpay/", {"shipping_address": "Test address"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data.get("mock"))
        self.assertIn("order_id", res.data)
