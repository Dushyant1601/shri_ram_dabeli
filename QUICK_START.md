# QUICK START GUIDE
## Shree Ram Dabeli Center — Phase 1

Get the project running in 2 minutes! ⚡

---

## Step 1: Navigate to Backend Directory
```bash
cd backend
```

## Step 2: Install Dependencies
```bash
npm install
```

## Step 3: Start the Server
```bash
npm start
```

You should see:
```
Shree Ram Dabeli Center server running on http://localhost:4000
```

## Step 4: Access the Website

### Customer Website
Open your browser and visit:
```
http://localhost:4000/
```

### Admin CRM
Open:
```
http://localhost:4000/admin.html
```

**Admin Login**:
- Username: `admin`
- Password: `admin123`

---

## What You Can Do

### On Customer Website
✅ Search menu items by name (try "cheese")
✅ Filter by category (Dabeli, Shrikhand, Beverages)
✅ Sort by price or name
✅ Add items to cart
✅ Proceed to checkout
✅ Place test orders
✅ See unique QR code for each order

### On Admin Dashboard
✅ View all orders
✅ Update order status (Pending → Preparing → Ready → Completed)
✅ Manage menu items (add, edit, remove)
✅ View customer list
✅ See revenue statistics
✅ View top selling items

---

## Test Data

The project comes with sample data:

### Pre-loaded Menu Items
- Classic Kutchi Dabeli (₹30)
- Cheese Dabeli (₹45)
- Schezwan Dabeli (₹40)
- Dry Fruit Dabeli (₹50)
- Plain Shrikhand (₹60)
- Mango Shrikhand (₹70)
- Masala Chaas (₹20)
- Sweet Lassi (₹40)

### Shop Information
- **Name**: Shree Ram Dabeli Center
- **Location**: Gwalior, Madhya Pradesh
- **Phone**: +919893381790
- **Hours**: 12:00 PM – 10:15 PM (Daily)

---

## Browser Console

Open your browser's developer console (F12 or Ctrl+Shift+I) and watch:
- API calls to `/api/menu`
- Order submission to `/api/orders`
- Cart state updates
- No errors ✓

---

## For Development

Enable auto-reload during development:
```bash
npm run dev
```

This uses `--watch` flag to restart server on file changes.

---

## Troubleshooting

### "Port 4000 already in use"
```bash
# Kill the process using port 4000
# On Windows:
netstat -ano | findstr :4000
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -i :4000
kill -9 <PID>
```

### Server won't start
- Check if Node.js is installed: `node --version`
- Check if npm is installed: `npm --version`
- Try deleting `node_modules` and running `npm install` again

### Styles not loading
- Hard refresh your browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Check that `frontend/css/style.css` exists
- Check browser console for 404 errors

### API calls failing
- Ensure backend is running (check terminal)
- Check that backend is on `http://localhost:4000`
- Check browser Network tab in DevTools

---

## Project Structure

```
shree-ram-dabeli-crm/
├── backend/                    # Backend API server
│   ├── routes/
│   │   ├── auth.js            # Login & authentication
│   │   ├── menu.js            # Menu management
│   │   ├── orders.js          # Order handling
│   │   ├── shop.js            # Shop info
│   │   └── reports.js         # Analytics
│   ├── server.js              # Express app
│   ├── db.js                  # Database layer
│   ├── seed.js                # Initial data
│   └── package.json
│
└── frontend/                   # Customer website & Admin CRM
    ├── index.html             # Customer website
    ├── admin.html             # Admin dashboard
    ├── js/
    │   ├── api.js             # API client
    │   ├── store.js           # Menu & cart logic
    │   └── admin.js           # Admin dashboard logic
    └── css/
        └── style.css          # All styles
```

---

## Key Features

### Customer Website (index.html)
- **Search**: Real-time menu search
- **Filter**: Category-based filtering
- **Sort**: Price, name, popularity
- **Cart**: Add/remove items, adjust quantities
- **Checkout**: Simple checkout form
- **Receipt**: Order confirmation with QR code

### Admin Dashboard (admin.html)
- **Orders**: View all orders, update status
- **Menu**: Add/edit/remove items
- **Customers**: View customer list and spending
- **Analytics**: Revenue charts, top items
- **Reports**: Dashboard with key metrics

---

## API Endpoints

### Public
- `GET /api/health` — Server health check
- `GET /api/shop` — Shop information
- `GET /api/menu` — List all menu items
- `POST /api/orders` — Create new order
- `GET /api/orders/:id` — Get order details

### Admin (Requires Login)
- `POST /api/auth/login` — Admin login
- `GET /api/auth/me` — Current user
- `GET /api/orders` — List all orders
- `PATCH /api/orders/:id/status` — Update status
- `POST /api/menu` — Add menu item
- `PUT /api/menu/:id` — Edit menu item
- `DELETE /api/menu/:id` — Delete menu item
- `GET /api/reports/dashboard` — Dashboard stats
- `GET /api/reports/customers` — Customer data

---

## Next Steps

1. **Explore the UI**
   - Search for "cheese" in the menu
   - Try different sort options
   - Add items to cart
   - Proceed through checkout

2. **Test Admin Panel**
   - Log in with admin/admin123
   - View your order in the orders tab
   - Try changing order status
   - Check the dashboard

3. **Verify QR Codes**
   - Place an order and note the QR
   - Place another order
   - Compare the two QRs (they should be different!)

4. **Check Documentation**
   - Read `PHASE_1_GUIDE.md` for detailed info
   - Check `PROJECT_STATE.md` for project status
   - Review `PHASE_1_COMPLETION_REPORT.md` for full report

---

## Customization

### Change Shop Name
Edit `backend/seed.js`:
```javascript
const SHOP = {
  name: 'Your Shop Name',
  // ... other fields
};
```

### Change Admin Password
Edit `backend/.env`:
```
ADMIN_PASSWORD=your-new-password-here
```

### Change Colors
Edit `frontend/css/style.css`:
```css
:root {
  --chili: #8E2430;      /* Change primary color */
  --mustard: #E8A33D;    /* Change accent color */
  /* ... more colors */
}
```

---

## Tips & Tricks

✨ **Mobile Testing**: Open DevTools (F12) → Click mobile icon (Ctrl+Shift+M) → Test responsive design

📱 **Test on Phone**: Share your localhost with ngrok:
```bash
# Install ngrok, then:
ngrok http 4000
# Share the ngrok URL to your phone
```

🔍 **Debug API Calls**: Open browser DevTools → Network tab → Refresh page → See all API calls

📝 **Add Test Data**: Use Admin panel to add new menu items while server is running

🎨 **Try Themes**: Temporarily change CSS variables in DevTools to test color schemes

---

## Still Need Help?

1. **Check console errors**: F12 → Console tab
2. **Check server logs**: Look at terminal where server is running
3. **Verify file paths**: Ensure all files exist in `backend/` and `frontend/`
4. **Read full guides**: See `PHASE_1_GUIDE.md` for detailed documentation

---

**You're all set! Happy ordering! 🚀**
