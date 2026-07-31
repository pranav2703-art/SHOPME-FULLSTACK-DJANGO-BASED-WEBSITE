# 🛍️ ShopMe — Full-Stack E-Commerce Application

A complete, production-ready e-commerce platform with:
- **Django REST Framework** backend
- **MySQL** database
- **JWT Authentication** (real tokens with refresh + blacklist)
- **React.js** frontend
- **AI Chatbot** powered by Claude (Anthropic)

---

## 🏗️ Project Structure

```
shopme-fullstack/
│
├── backend/                        # Django REST API
│   ├── config/
│   │   ├── settings.py             # Django settings (MySQL, JWT, CORS)
│   │   ├── urls.py                 # Root URL config
│   │   └── wsgi.py
│   ├── shopme_api/
│   │   ├── models.py               # User, Product, Cart, Order, Wishlist
│   │   ├── serializers.py          # DRF serializers + custom JWT
│   │   ├── views.py                # All API views
│   │   ├── urls.py                 # API routes
│   │   ├── admin.py                # Django admin config
│   │   └── management/commands/
│   │       └── seed_data.py        # Database seeder
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
└── frontend/                       # React Application
    ├── src/
    │   ├── services/
    │   │   └── api.js              # Axios-style API client (JWT auto-refresh)
    │   ├── hooks/
    │   │   ├── useAuth.js          # Login, register, logout, session restore
    │   │   ├── useCart.js          # Cart synced with Django API
    │   │   ├── useWishlist.js      # Wishlist synced with Django API
    │   │   └── useToast.js         # Toast notifications
    │   ├── components/
    │   │   ├── SharedComponents.jsx # Navbar, Footer, Toast, Chatbot
    │   │   ├── LoginModal.jsx       # Real JWT auth modal
    │   │   ├── HomePage.jsx         # Products from API + category filter
    │   │   ├── CartPage.jsx         # Live cart + checkout
    │   │   ├── WishlistPage.jsx     # Wishlist from API
    │   │   └── OrdersPage.jsx       # Order history
    │   ├── App.jsx                  # Root component
    │   └── index.js
    ├── public/index.html
    ├── package.json
    └── .env.example
```

---

## 🚀 Setup Instructions

### Prerequisites
- Python 3.11+
- Node.js 18+
- MySQL 8.0+

---

### 1. MySQL Database Setup

```sql
-- Run in MySQL shell
CREATE DATABASE shopme_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'shopme_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON shopme_db.* TO 'shopme_user'@'localhost';
FLUSH PRIVILEGES;
```

---

### 2. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials and secret key

# Run database migrations
python manage.py makemigrations
python manage.py migrate

# Seed products and categories
python manage.py seed_data

# Create Django admin superuser
python manage.py createsuperuser

# Start backend server
python manage.py runserver
# API available at http://localhost:8000/api/
# Admin panel at http://localhost:8000/admin/
```

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Set REACT_APP_API_URL=http://localhost:8000/api
# Set REACT_APP_ANTHROPIC_API_KEY=your_key

# Start development server
npm start
# App available at http://localhost:3000
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register new user |
| POST | `/api/auth/login/` | Login → returns JWT tokens |
| POST | `/api/auth/logout/` | Blacklist refresh token |
| POST | `/api/auth/token/refresh/` | Refresh access token |
| GET/PATCH | `/api/auth/profile/` | Get or update profile |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories/` | List all categories |
| GET | `/api/products/` | List products (filter, search, order) |
| GET | `/api/products/<id>/` | Product detail |

### Cart (requires auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/cart/` | Get cart with totals |
| POST | `/api/cart/` | Add item |
| PATCH | `/api/cart/<id>/` | Update quantity |
| DELETE | `/api/cart/<id>/` | Remove item |
| DELETE | `/api/cart/clear/` | Clear cart |

### Wishlist (requires auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wishlist/` | Get wishlist |
| POST | `/api/wishlist/` | Add item |
| DELETE | `/api/wishlist/<id>/` | Remove item |

### Orders (requires auth)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders/` | Order history |
| POST | `/api/orders/place/` | Place order from cart |
| GET | `/api/orders/<id>/` | Order detail |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.11, Django 5.0, Django REST Framework |
| Auth | JWT via `djangorestframework-simplejwt` (access + refresh + blacklist) |
| Database | MySQL 8.0 |
| ORM | Django ORM |
| CORS | `django-cors-headers` |
| Frontend | React 18, custom hooks |
| HTTP Client | Native `fetch` with auto JWT refresh |
| AI Chatbot | Anthropic Claude (claude-sonnet) |

---

## 🔒 Security Features

- JWT access tokens (60-min expiry) + refresh tokens (7-day expiry)
- Refresh token blacklist on logout
- Auto token rotation on refresh
- Environment variables for all secrets
- CORS whitelisting
- Password hashing via Django's built-in PBKDF2

---

## 📄 License

MIT © 2025 ShopMe
