# MozTunes Payment Integration Architecture

## Overview
This document outlines the architecture for implementing MPesa/EMola payment integration via Pay Suite API for the MozTunes music platform.

## Current State Analysis

### Backend Implementation
- **Orders Route**: Basic Pay Suite integration exists (`backend/src/routes/orders.ts`)
- **Payment Flow**: Order creation → Pay Suite API call → Returns checkout URL
- **Webhook Handler**: Partially implemented but needs completion
- **Data Storage**: In-memory arrays (needs migration to database)

### Frontend Implementation
- **Album Page**: Basic purchase button with hardcoded user ID
- **Missing**: Payment method selection, status tracking, download functionality

## Architecture Design

### System Components

```mermaid
graph TB
    User[User/Frontend] -->|1. Initiate Purchase| Frontend[React Frontend]
    Frontend -->|2. Create Order| Backend[Node.js Backend]
    Backend -->|3. Call Pay Suite| PaySuite[Pay Suite API]
    PaySuite -->|4. Payment Processing| Mpesa[MPesa Gateway]
    PaySuite -->|4. Payment Processing| Emola[EMola Gateway]
    PaySuite -->|5. Webhook Callback| Backend
    Backend -->|6. Update Order Status| Database[(PostgreSQL)]
    Backend -->|7. Grant Access| Frontend
    Frontend -->|8. Download Content| User
```

### Payment Flow Sequence

1. **User initiates purchase** on album/track page
2. **Frontend sends order request** to backend with selected payment method
3. **Backend creates order record** with status "pending"
4. **Backend calls Pay Suite API** to create payment session
5. **Pay Suite returns checkout URL** for selected payment method (MPesa/EMola)
6. **User completes payment** via Pay Suite interface
7. **Pay Suite sends webhook** to backend with payment result
8. **Backend updates order status** and creates purchase records
9. **User gains access** to purchased content (streaming/download)

## Implementation Plan

### Phase 1: Backend Payment Service Enhancement

#### 1.1 Database Integration
- Migrate from in-memory arrays to PostgreSQL
- Create proper schema for orders, order_items, purchases
- Add database connection configuration

#### 1.2 Payment Service Layer
- Extract Pay Suite API calls to dedicated service module
- Implement retry logic for failed API calls
- Add payment method validation (MPesa/EMola only)

#### 1.3 Webhook Handler Completion
- Complete webhook signature verification
- Handle all Pay Suite webhook events:
  - `payment.success`: Grant access, update order status
  - `payment.failed`: Update order status, notify user
  - `payment.cancelled`: Update order status
- Implement idempotency to prevent duplicate processing

### Phase 2: Frontend Payment UI

#### 2.1 Payment Method Selection
- Create payment method selection component
- Show MPesa and EMola logos/options
- Display payment instructions based on selected method

#### 2.2 Purchase Flow Enhancement
- Integrate with AuthContext for real user ID
- Add loading states and error handling
- Implement polling for payment status updates

#### 2.3 Success/Failure Pages
- Create payment success page with download links
- Create payment failure page with retry options
- Add purchase history view

### Phase 3: Content Delivery & Download

#### 3.1 Download Authorization
- Create secure download endpoints with token validation
- Implement rate limiting for downloads
- Track download counts per purchase

#### 3.2 Offline Access Management
- Store purchase records for offline validation
- Implement license key generation for paid content
- Add expiration logic for promotional content

## Technical Specifications

### Pay Suite API Integration

```typescript
interface PaySuitePaymentRequest {
  amount: number;
  reference: string;
  description: string;
  method: 'mpesa' | 'emola';
  return_url: string;
  callback_url: string;
  metadata?: Record<string, any>;
}

interface PaySuitePaymentResponse {
  status: 'success' | 'error';
  data: {
    id: string;
    reference: string;
    checkout_url: string;
    expires_at: string;
  };
}
```

### Database Schema Additions

```sql
-- Orders table (enhancement)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS pay_suite_payment_id VARCHAR(255);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS pay_suite_reference VARCHAR(255);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS checkout_url TEXT;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP;

-- Purchases table
CREATE TABLE purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  order_id UUID NOT NULL REFERENCES orders(id),
  item_type VARCHAR(50) NOT NULL,
  item_id UUID NOT NULL,
  license_key VARCHAR(255),
  download_count INTEGER DEFAULT 0,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_purchases_user_id ON purchases(user_id);
CREATE INDEX idx_purchases_license_key ON purchases(license_key);
```

### Environment Configuration

```env
# Pay Suite Configuration
PAY_SUITE_API_URL=https://api.paysuite.com/v1
PAY_SUITE_API_TOKEN=your_api_token_here
PAY_SUITE_WEBHOOK_SECRET=your_webhook_secret_here
PAY_SUITE_RETURN_URL=http://localhost:5173/payment/success
PAY_SUITE_CALLBACK_URL=http://localhost:4000/api/payments/paysuite/webhook

# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/moztunes
```

## Security Considerations

1. **Webhook Security**: Validate HMAC signatures from Pay Suite
2. **Database Security**: Use parameterized queries to prevent SQL injection
3. **Download Security**: Generate time-limited tokens for content access
4. **Payment Data**: Never store sensitive payment information locally
5. **API Keys**: Store in environment variables, not in code

## Testing Strategy

1. **Unit Tests**: Mock Pay Suite API responses
2. **Integration Tests**: Test full payment flow with sandbox Pay Suite
3. **Webhook Testing**: Use ngrok for local webhook testing
4. **End-to-End Tests**: Simulate complete user purchase journey

## Monitoring & Logging

1. **Payment Metrics**: Track success/failure rates per payment method
2. **Error Tracking**: Log Pay Suite API errors for debugging
3. **Webhook Logs**: Record all incoming webhook payloads
4. **Performance Monitoring**: Track API response times

## Success Criteria

1. Users can successfully purchase albums via MPesa or EMola
2. Payment status is accurately tracked and displayed
3. Purchased content is immediately accessible for download
4. Webhook processing is reliable and idempotent
5. System handles payment failures gracefully

## Next Steps

1. Implement database migration scripts
2. Complete webhook handler implementation
3. Build frontend payment UI components
4. Create mock Pay Suite API for testing
5. Conduct end-to-end testing with real payment scenarios