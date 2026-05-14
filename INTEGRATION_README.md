# PotHub Frontend — Backend Integration Guide

## What Was Changed

Your static frontend has been connected to the Node.js/Express backend. Here is what changed in each file:

### New Files
| File | Purpose |
|------|---------|
| `js/api.js` | API client that talks to the backend (ALL requests go through this) |
| `js/auth.js` | Real login/register with JWT tokens from backend |
| `js/cart.js` | Cart synced to database when logged in, localStorage when guest |
| `js/checkout.js` | Orders saved to backend database |
| `js/products.js` | Products fetched from `/api/products` instead of static JSON |
| `js/app.js` | Search now queries backend API |
| `js/wishlist.js` | Wishlist stays local (no backend table for it yet) |

### Updated HTML Files
All 14 HTML files now load `api.js` BEFORE `products.js`:
```html
<script src="js/api.js"></script>
<script src="js/products.js"></script>
```

---

## How It Works

### Guest User (Not Logged In)
- Cart → saved in browser localStorage
- Wishlist → saved in browser localStorage
- Products → fetched from backend API
- Search → queries backend API

### Logged In User
- Cart → synced to backend database (persists across devices)
- Orders → saved to backend database
- Profile → fetched from backend
- Everything else → same as guest

---

## Setup Steps

### 1. Backend Must Be Running
Make sure your backend server is running:
```bash
cd fullstack-backend
npm run dev
```
Server should be at `http://localhost:5000`

### 2. Update CORS If Needed
If your frontend runs on a different port than `5173`, edit backend `.env`:
```env
CLIENT_URL=http://localhost:5500   # or whatever port your frontend uses
```
Then restart the backend.

### 3. Open Frontend
Open any HTML file in your browser (e.g., `index.html`).

If using VS Code Live Server, right-click `index.html` → "Open with Live Server".

---

## API Endpoints Being Used

| Frontend Feature | Backend Endpoint |
|-----------------|------------------|
| Product listing | `GET /api/products` |
| Product details | `GET /api/products/:slug` |
| Search | `GET /api/products/search?q=...` |
| Categories | `GET /api/categories` |
| Featured products | `GET /api/products/featured` |
| Login | `POST /api/auth/login` |
| Register | `POST /api/auth/register` |
| Get cart | `GET /api/cart` |
| Add to cart | `POST /api/cart` |
| Update cart | `PATCH /api/cart/:id` |
| Remove from cart | `DELETE /api/cart/:id` |
| Create order | `POST /api/orders` |
| Get my orders | `GET /api/orders/my-orders` |

---

## Testing The Integration

### Test 1: Products Load from Backend
1. Open `index.html`
2. Open browser DevTools → Network tab
3. You should see a request to `http://localhost:5000/api/products`
4. Products should display (seeded data from backend)

### Test 2: Search Works
1. Click search icon in navbar
2. Type "ceramic" or "bowl"
3. Results should appear from backend search API

### Test 3: Login
1. Go to `login.html`
2. Use seeded admin account:
   - Email: `admin@example.com`
   - Password: `Admin123!`
3. After login, you should be redirected to `index.html`
4. Navbar account icon should now link to `account.html`

### Test 4: Add to Cart (Logged In)
1. Login first
2. Go to `shop.html`
3. Click "Add to Cart" on any product
4. Cart badge should update
5. Open cart drawer → item should appear
6. Refresh page → cart should still have the item (loaded from backend!)

### Test 5: Place Order
1. Add items to cart while logged in
2. Go to `checkout.html`
3. Fill shipping details
4. Click "Place Order"
5. Should redirect to `account.html` with order confirmation

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Failed to load products" | Backend not running. Start it with `npm run dev` |
| CORS errors in console | Update `CLIENT_URL` in backend `.env` to match your frontend URL |
| Login not working | Check backend is running and database is seeded |
| Cart empty after refresh (logged in) | Make sure you are logged in. Guest cart uses localStorage only |
| Images not showing | Backend seeded products use placeholder images. Upload real images via admin |

---

## Next Steps (Optional Enhancements)

1. **Admin Panel** — Create `admin.html` with forms to add/edit products using `api.createProduct()`
2. **Order History** — Update `account.html` to show real orders from `api.getMyOrders()`
3. **Reviews** — Add product reviews (requires backend schema extension)
4. **Real Payments** — Integrate Stripe in checkout flow
5. **Email Notifications** — Add SendGrid/Nodemailer for order confirmations

---

## File Structure

```
pothub-integrated/
├── index.html          ← Homepage (fetches products from API)
├── shop.html           ← Product grid with filters
├── product.html        ← Product details from API
├── cart.html           ← Cart page
├── checkout.html       ← Checkout → creates backend order
├── account.html        ← User dashboard
├── login.html          ← Login form → backend JWT
├── register.html       ← Register form → backend
├── wishlist.html       ← Wishlist (localStorage)
├── about.html
├── contact.html
├── faq.html
├── blog.html
├── collections.html
├── css/
│   ├── style.css
│   ├── animations.css
│   └── responsive.css
├── js/
│   ├── api.js          ← NEW: API client
│   ├── app.js          ← UPDATED: Search uses API
│   ├── auth.js         ← UPDATED: Real backend auth
│   ├── cart.js         ← UPDATED: Backend cart sync
│   ├── checkout.js     ← UPDATED: Backend orders
│   ├── products.js     ← UPDATED: Fetch from API
│   ├── wishlist.js     ← UPDATED: Minor fixes
│   └── animations.js   ← No changes
├── components/
│   ├── navbar.html     ← UPDATED: Auth-aware links
│   └── footer.html
└── data/
    └── products.json   ← Fallback data
```
