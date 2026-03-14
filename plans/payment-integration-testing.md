# MozTunes Payment Integration Testing Guide

## Overview
This document provides instructions for testing the MPesa/EMola payment integration via Pay Suite API in the MozTunes platform.

## Architecture Summary
The payment integration consists of:
1. **Backend Payment Service**: Handles order creation, Pay Suite API communication, and webhook processing
2. **Frontend Payment UI**: Payment method selection and purchase flow in AlbumPage
3. **Database Schema**: PostgreSQL tables for orders, purchases, and download tracking
4. **Mock Pay Suite API**: Local testing server that simulates the Pay Suite payment gateway

## Setup Instructions

### 1. Database Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create PostgreSQL database (if not exists)
createdb moztunes

# Run migrations
node scripts/migrate.js
```

### 2. Environment Configuration
Update `backend/.env` with:
```env
PORT=4000
JWT_SECRET=moztunes-super-secret-change-in-prod
DATABASE_URL=postgresql://user:password@localhost:5432/moztunes

# Pay Suite Configuration (for mock API)
PAY_SUITE_API_URL=http://localhost:8000/api/v1
PAY_SUITE_API_TOKEN=mock-api-token-123
PAY_SUITE_WEBHOOK_SECRET=mock-webhook-secret-123
PAY_SUITE_RETURN_URL=http://localhost:5173/payment/success
PAY_SUITE_CALLBACK_URL=http://localhost:4000/api/orders/paysuite/webhook
```

### 3. Start Services

#### Backend Server:
```bash
cd backend
npm run dev
```

#### Frontend Server:
```bash
cd web
npm install
npm run dev
```

#### Mock Pay Suite API:
```bash
cd backend
node scripts/mock-pay-suite.js
```

## Testing Scenarios

### Scenario 1: Complete Payment Flow
1. **Start all services** (backend, frontend, mock Pay Suite)
2. **Navigate to** `http://localhost:5173`
3. **Login/Register** using the auth system
4. **Browse to a paid album** (albums with price > 0)
5. **Click "Comprar Álbum"**
6. **Select payment method** (M-Pesa or E-Mola)
7. **Click "Confirmar Pagamento"**
8. **You'll be redirected** to the mock Pay Suite checkout page
9. **Choose payment outcome**:
   - "Simulate Successful Payment"
   - "Simulate Failed Payment"
   - "Cancel Payment"
10. **Verify results**:
    - Successful payment: Album should show as purchased, download button appears
    - Failed payment: Error message shown, album remains unpurchased

### Scenario 2: Webhook Processing
1. **Monitor backend logs** during payment simulation
2. **Verify webhook processing**:
   - Check console for "Processing webhook" messages
   - Verify order status updates in database
   - Confirm purchase records are created for successful payments

### Scenario 3: Download Authorization
1. **After successful purchase**, click "Baixar Álbum"
2. **Verify download token generation** (check network requests)
3. **Test download endpoint**: `GET /api/download/:token`
4. **Verify download stats** increment

## API Endpoints

### Payment Endpoints
- `POST /api/orders` - Create order and payment
- `GET /api/orders/me` - Get user orders
- `GET /api/orders/:orderId` - Get order details
- `POST /api/orders/paysuite/webhook` - Pay Suite webhook handler

### Download Endpoints
- `POST /api/download/token` - Generate download token
- `GET /api/download/:token` - Download file using token
- `GET /api/download/stats` - Get user download stats
- `POST /api/download/check` - Check download permission

## Database Verification

### Check Orders:
```sql
SELECT * FROM orders ORDER BY created_at DESC;
```

### Check Purchases:
```sql
SELECT * FROM purchases ORDER BY created_at DESC;
```

### Check Downloads:
```sql
SELECT item_type, item_id, download_count FROM purchases WHERE download_count > 0;
```

## Troubleshooting

### Common Issues:

1. **Database Connection Error**
   - Verify PostgreSQL is running
   - Check DATABASE_URL in .env file
   - Run migrations: `node scripts/migrate.js`

2. **Payment Creation Fails**
   - Verify mock Pay Suite API is running on port 8000
   - Check PAY_SUITE_API_TOKEN in .env matches mock server
   - Monitor backend logs for API errors

3. **Webhook Not Processing**
   - Verify PAY_SUITE_WEBHOOK_SECRET matches mock server
   - Check backend is running on port 4000
   - Monitor mock Pay Suite console for webhook attempts

4. **Frontend Not Loading**
   - Verify React dev server is running on port 5173
   - Check browser console for errors
   - Ensure backend CORS is configured correctly

## Mock Pay Suite API Details

### Endpoints:
- `POST /api/v1/payments` - Create payment (returns checkout URL)
- `GET /checkout/:paymentId` - Mock checkout page
- `GET /health` - Health check
- `GET /api/v1/payments` - List all payments

### Testing Features:
- Interactive checkout page with payment simulation
- Webhook automation to your backend
- Payment status tracking
- No real money involved

## Security Testing

### Test Cases:
1. **Unauthorized Access**: Try to access orders without authentication
2. **Token Validation**: Test download with invalid/expired tokens
3. **Webhook Security**: Test webhook with invalid signature
4. **Purchase Verification**: Attempt to download unpurchased content

## Performance Testing

### Load Testing (Optional):
1. **Concurrent Payments**: Simulate multiple users purchasing simultaneously
2. **Webhook Volume**: Test webhook processing under load
3. **Database Performance**: Monitor query performance during peak load

## Next Steps

### Production Readiness:
1. **Replace mock API** with real Pay Suite API credentials
2. **Implement proper error handling** and retry logic
3. **Add monitoring** and alerting for payment failures
4. **Implement refund processing**
5. **Add payment analytics** and reporting

### Enhanced Features:
1. **Payment status polling** for real-time updates
2. **Email notifications** for payment receipts
3. **Invoice generation** for purchases
4. **Subscription payments** for recurring content
5. **Multi-currency support**

## Support
For issues with the payment integration, check:
1. Backend server logs
2. Mock Pay Suite console output
3. Browser developer console
4. Database connection status

Refer to the architecture document for detailed system design: `plans/payment-integration-architecture.md`