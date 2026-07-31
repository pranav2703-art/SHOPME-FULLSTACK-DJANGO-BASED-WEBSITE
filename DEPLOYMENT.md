# 🚀 ShopMe — GitHub Push & Deployment Guide

## Step 1 — One-time Git Setup (skip if done)

```bash
git config --global user.name  "Your Name"
git config --global user.email "you@example.com"
```

---

## Step 2 — Create GitHub Repository

1. Go to https://github.com → click **"New"**
2. Repository name: `shopme-fullstack`
3. Set to **Public** (or Private)
4. **Do NOT** tick "Add README" — we already have one
5. Click **"Create repository"**

---

## Step 3 — Push Code to GitHub

```bash
# Navigate to the project root
cd shopme-fullstack

# Initialise Git
git init

# Add all files
git add .

# First commit
git commit -m "🛍️ Initial commit: ShopMe full-stack e-commerce app"

# Connect to your GitHub repo  (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/shopme-fullstack.git

# Push to main branch
git branch -M main
git push -u origin main
```

Your code is now on GitHub ✅

---

## Step 4 — Local Development Setup

### 4a. MySQL — create the database

```sql
-- In MySQL shell / Workbench
CREATE DATABASE shopme_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'shopme_user'@'localhost' IDENTIFIED BY 'yourpassword';
GRANT ALL PRIVILEGES ON shopme_db.* TO 'shopme_user'@'localhost';
FLUSH PRIVILEGES;
```

### 4b. Backend

```bash
cd backend

# Virtual environment
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate

# Install packages
pip install -r requirements.txt

# Environment variables
cp .env.example .env
# Edit .env — fill DB_PASSWORD, DJANGO_SECRET_KEY

# Migrate + seed
python manage.py makemigrations
python manage.py migrate
python manage.py seed_data

# Create admin user
python manage.py createsuperuser

# Run server
python manage.py runserver
# → http://localhost:8000/api/
# → http://localhost:8000/admin/
```

### 4c. Frontend

```bash
cd frontend

# Install packages
npm install

# Environment variables
cp .env.example .env
# REACT_APP_API_URL=http://localhost:8000/api
# REACT_APP_ANTHROPIC_API_KEY=sk-ant-...

# Run app
npm start
# → http://localhost:3000
```

---

## Step 5 — OR Use Docker (easiest)

```bash
# From the project root
docker-compose up --build

# App runs at:
#   Frontend → http://localhost:3000
#   Backend  → http://localhost:8000/api/
#   Admin    → http://localhost:8000/admin/
```

---

## Step 6 — Deploy Backend to Railway (free)

1. Go to https://railway.app → **New Project → Deploy from GitHub**
2. Select your `shopme-fullstack` repo → choose `backend` folder
3. Add a **MySQL** plugin inside Railway (one click)
4. Set environment variables in Railway dashboard:
   ```
   DJANGO_SECRET_KEY = <generate a strong key>
   DEBUG             = False
   DB_NAME           = (from Railway MySQL plugin)
   DB_USER           = (from Railway MySQL plugin)
   DB_PASSWORD       = (from Railway MySQL plugin)
   DB_HOST           = (from Railway MySQL plugin)
   DB_PORT           = 3306
   ALLOWED_HOSTS     = your-app.railway.app
   ```
5. Add start command: `python manage.py migrate && python manage.py runserver 0.0.0.0:$PORT`
6. Railway gives you a live URL like `https://shopme-backend.railway.app`

---

## Step 7 — Deploy Frontend to Vercel (free)

1. Go to https://vercel.com → **New Project → Import from GitHub**
2. Select `shopme-fullstack` → set **Root Directory** to `frontend`
3. Add environment variables:
   ```
   REACT_APP_API_URL            = https://shopme-backend.railway.app/api
   REACT_APP_ANTHROPIC_API_KEY  = sk-ant-...
   ```
4. Click **Deploy** → live in ~60 seconds ✅
5. Your app is at `https://shopme.vercel.app`

---

## Step 8 — Future Updates (push + auto-deploy)

```bash
# After making any change
git add .
git commit -m "feat: describe your change"
git push

# Vercel and Railway auto-redeploy on every push to main ✅
```

---

## 🌐 Final Architecture

```
GitHub (code)
    │
    ├── Vercel         → React frontend (https://shopme.vercel.app)
    │                      calls ↓
    └── Railway        → Django REST API (https://shopme-backend.railway.app/api/)
                            connects ↓
                         MySQL DB  (Railway plugin — managed)
```

---

## 🔑 API Endpoints Quick Reference

| Endpoint | Method | Auth? | Description |
|----------|--------|-------|-------------|
| `/api/auth/register/` | POST | No | Register |
| `/api/auth/login/` | POST | No | Login → JWT tokens |
| `/api/auth/logout/` | POST | Yes | Blacklist token |
| `/api/auth/profile/` | GET/PATCH | Yes | Profile |
| `/api/products/` | GET | No | List + search |
| `/api/categories/` | GET | No | Categories |
| `/api/cart/` | GET/POST | Yes | View / Add to cart |
| `/api/cart/<id>/` | PATCH/DELETE | Yes | Update / Remove |
| `/api/wishlist/` | GET/POST | Yes | View / Add |
| `/api/orders/place/` | POST | Yes | Checkout |
| `/api/orders/` | GET | Yes | Order history |
