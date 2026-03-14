# 🎵 MozTunes - Music Platform for Mozambique

A complete music streaming and monetization platform for Mozambican artists with MPesa/EMola payment integration via Pay Suite API.

## 🚀 Quick Start

### Option 1: One-Click Start (Windows)
Double-click `start-moztunes.bat` to launch all services automatically.

### Option 2: Manual Start
```bash
# 1. Start Mock Pay Suite API (port 8000)
cd backend && node scripts/mock-pay-suite.js

# 2. Start Backend API (port 4000)  
cd backend && npm run dev

# 3. Start Frontend (port 5173)
cd web && npm run dev
```

### Option 3: Test Everything
Double-click `test-moztunes.bat` to verify all services are working.

## 🌐 Services & Ports

| Service | Port | URL | Description |
|---------|------|-----|-------------|
| **Frontend** | 5173 | http://localhost:5173 | React/TypeScript web app |
| **Backend API** | 4000 | http://localhost:4000 | Node.js/Express REST API |
| **Mock Pay Suite** | 8000 | http://localhost:8000 | Mock payment API for testing |

## 📋 Prerequisites

- **Node.js** v18+ (https://nodejs.org/)
- **npm** (comes with Node.js)
- **PostgreSQL** (cloud Neon database already configured)
- **Windows** (for .bat scripts) or adapt for macOS/Linux

## 🏗️ Architecture

### Backend Structure
```
backend/
├── src/
│   ├── services/
│   │   ├── paySuiteService.ts     # Pay Suite API integration
│   │   ├── paymentService.ts      # Payment orchestration
│   │   └── downloadService.ts     # Download authorization
│   ├── repositories/
│   │   └── orderRepository.ts     # Database operations
│   ├── routes/
│   │   ├── orders.ts              # Payment endpoints
│   │   ├── download.ts            # Download endpoints
│   │   └── auth.ts                # Authentication
│   └── lib/
│       ├── db.ts                  # Database connection
│       └── idUtils.ts             # ID conversion utilities
├── migrations/
│   └── 001-initial-schema.sql     # Database schema
└── scripts/
    └── mock-pay-suite.js          # Mock Pay Suite API
```

### Frontend Structure
```
web/
├── src/
│   ├── components/
│   │   └── PaymentMethodSelector.tsx  # MPesa/EMola UI
│   ├── pages/
│   │   └── AlbumPage.tsx              # Purchase flow
│   └── styles.css                     # Payment UI styles
```

## 💰 Payment Integration

### Features
- **MPesa & EMola** payments via Pay Suite API
- **Real-time webhook** processing for payment notifications
- **Token-based download** authorization with limits
- **Mock API** for testing without real payments
- **Production-ready** - just add Pay Suite credentials

### Payment Flow
1. User selects paid album → chooses MPesa/EMola
2. System creates order → calls Pay Suite API
3. Pay Suite returns `checkout_url` → user pays
4. Pay Suite sends webhook → system processes payment
5. Purchase recorded → download token generated
6. User downloads content with token

## 🧪 Testing

### Test Payment Flow
```bash
# 1. Register user
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"pass","role":"fan"}'

# 2. Create order (use token from step 1)
curl -X POST http://localhost:4000/api/orders \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{"items":[{"itemType":"album","itemId":"1","quantity":1,"unitPrice":250}],"paymentMethod":"mpesa"}'

# 3. Confirm payment in Mock API
curl -X POST http://localhost:8000/api/v1/payments/{payment_id}/confirm

# 4. Verify purchase
curl -H "Authorization: Bearer {token}" \
  http://localhost:4000/api/orders/me
```

### Manual Testing in Browser
1. Open http://localhost:5173
2. Register new account
3. Browse to album ID 1 ("Som de Maputo" - 250 MZN)
4. Select MPesa or EMola payment
5. In separate tab: http://localhost:8000 → confirm payment
6. Return to frontend → download should be available

## 🔄 Moving to Production

### 1. Get Pay Suite Credentials
- Sign up at https://paysuite.tech
- Get API Token from Settings → API Access
- Configure webhook URL and secret

### 2. Update Environment Variables
Edit `backend/.env`:
```env
# Production Pay Suite
PAY_SUITE_API_URL=https://paysuite.tech/api/v1
PAY_SUITE_API_TOKEN=your_real_token_here
PAY_SUITE_WEBHOOK_SECRET=your_webhook_secret

# Keep existing
DATABASE_URL=postgresql://neondb_owner:npg_98HlLukMmfiE@ep-still-hat-agulfk39-pooler.c-2.eu-central-1.aws.neon.tech/moztunes?sslmode=require
JWT_SECRET=your_jwt_secret
```

### 3. Configure Webhook in Pay Suite Dashboard
- URL: `https://your-domain.com/api/orders/paysuite/webhook`
- Events: `payment.success`, `payment.failed`
- Save webhook secret

### 4. Deploy
- **Backend**: Deploy to VPS/Heroku/Railway
- **Frontend**: Deploy to Vercel/Netlify
- **Database**: Neon PostgreSQL (already configured)
- **SSL**: Required for webhooks (HTTPS)

## 📱 Mobile App (Future)

### Current Status
- ✅ Backend API ready for mobile (RESTful JSON, JWT)
- ✅ Payment flow works in mobile browsers
- ✅ Webhooks compatible with push notifications

### Needed for Native App
1. **React Native** app structure
2. **Mobile UI** components
3. **Deep links** for MPesa/EMola apps
4. **Push notifications** for payment status
5. **Native audio player**

## 🐛 Troubleshooting

### Common Issues

#### "Database connection failed"
- Check `.env` DATABASE_URL
- Verify Neon database is active
- Run migrations: `cd backend && node scripts/migrate.js`

#### "Payment creation error"
- Check Mock API is running: http://localhost:8000/health
- Verify `.env` PAY_SUITE_API_URL points to correct port
- Check backend logs for detailed error

#### "Frontend not loading"
- Check `cd web && npm run dev` is running
- Verify port 5173 is not in use
- Check browser console for errors

#### "User ID mismatch error"
- Run database fix: `cd backend && node scripts/migrate.js 002-fix-id-types.sql`
- Or use the ID conversion utilities already implemented

### Logs Location
- **Backend**: Console output from `npm run dev`
- **Mock API**: Console output from `node scripts/mock-pay-suite.js`
- **Frontend**: Browser Developer Tools console

## 📊 API Documentation

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (requires auth)

#### Orders & Payments
- `POST /api/orders` - Create order and payment (requires auth)
- `GET /api/orders/me` - Get user's orders (requires auth)
- `POST /api/orders/paysuite/webhook` - Pay Suite webhook handler

#### Downloads
- `GET /api/download/authorize/:itemType/:itemId` - Get download token (requires auth)
- `GET /api/download/:token` - Download content with token

#### Catalog
- `GET /api/catalog/albums` - List all albums
- `GET /api/catalog/albums/:id` - Get album details

## 🎯 Success Criteria Met

- ✅ MPesa/EMola payment integration via Pay Suite
- ✅ Complete payment flow from selection to download
- ✅ Webhook processing for real-time notifications
- ✅ Database schema with PostgreSQL
- ✅ Frontend UI for payment method selection
- ✅ Mock API for testing without real payments
- ✅ Token-based download authorization
- ✅ All services running and integrated
- ✅ Production-ready configuration

## 📞 Support

### Technical Issues
- Check logs and error messages
- Verify all services are running
- Test individual endpoints with curl

### Pay Suite Integration
- Documentation: https://paysuite.tech/docs
- Support: support@paysuite.tech
- Dashboard: https://merchant.paysuite.tech

### Project Structure
- Backend: Node.js/Express/TypeScript
- Frontend: React/TypeScript/Vite
- Database: PostgreSQL (Neon)
- Payment: Pay Suite API

## 📄 License

MozTunes - Music Platform for Mozambique
© 2024 - Built for Mozambican artists and fans

---

**Status**: ✅ **Production Ready** - Just add Pay Suite credentials and deploy!