const express = require('express');
const cors = require('cors');
const crypto = require('crypto');

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.json());

// Mock database for payments
const payments = new Map();
const webhookSecret = 'mock-webhook-secret-123';

// Generate mock payment response according to PaySuite API documentation
function generateMockPayment(paymentRequest) {
  const paymentId = crypto.randomUUID(); // UUID format as per documentation
  const reference = paymentRequest.reference || `INV${Date.now()}`;

  return {
    status: 'success',
    data: {
      id: paymentId,
      amount: parseFloat(paymentRequest.amount),
      reference: reference,
      status: 'pending',
      checkout_url: `https://paysuite.test/checkout/${paymentId}`
    }
  };
}

// Generate webhook payload according to PaySuite documentation
function generateWebhookPayload(paymentId, event, paymentData) {
  return {
    event: event,
    data: {
      id: paymentId,
      amount: paymentData.amount,
      reference: paymentData.reference,
      transaction: {
        id: `tr_${crypto.randomBytes(6).toString('hex')}`,
        method: paymentData.method || 'mpesa',
        paid_at: new Date().toISOString()
      }
    },
    created_at: Math.floor(Date.now() / 1000),
    request_id: crypto.randomUUID()
  };
}

// Pay Suite API endpoints - following exact documentation
app.post('/api/v1/payments', (req, res) => {
  console.log('Mock Pay Suite: Creating payment', req.body);

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid API token'
    });
  }

  const { amount, reference, method, description, return_url, callback_url } = req.body;

  // Validation as per documentation
  if (!amount || !reference) {
    return res.status(422).json({
      status: 'error',
      message: 'Invalid input'
    });
  }

  if (amount <= 0) {
    return res.status(422).json({
      status: 'error',
      message: 'Amount must be greater than 0'
    });
  }

  // Create payment
  const paymentResponse = generateMockPayment({ amount, reference, method, description });
  const paymentData = paymentResponse.data;

  // Store payment with additional data
  payments.set(paymentData.id, {
    ...paymentData,
    method: method || 'mpesa',
    description: description || '',
    return_url: return_url || '',
    callback_url: callback_url || '',
    created_at: new Date().toISOString(),
    status: 'pending'
  });

  console.log('Mock Pay Suite: Payment created', paymentData.id);
  res.status(201).json(paymentResponse);
});

// Get payment details
app.get('/api/v1/payments/:id', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'error',
      message: 'Invalid API token'
    });
  }

  const paymentId = req.params.id;
  const payment = payments.get(paymentId);

  if (!payment) {
    return res.status(404).json({
      status: 'error',
      message: 'Payment request not found.'
    });
  }

  // If payment is "paid", include transaction details
  let responseData = { ...payment };
  if (payment.status === 'paid') {
    responseData.transaction = {
      id: 1,
      status: 'completed',
      transaction_id: `MPESA${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      paid_at: new Date().toISOString()
    };
  }

  res.status(200).json({
    status: 'success',
    data: responseData
  });
});

// Simulate payment confirmation (not in real API - for testing only)
app.post('/api/v1/payments/:id/confirm', (req, res) => {
  const paymentId = req.params.id;
  const payment = payments.get(paymentId);

  if (!payment) {
    return res.status(404).json({ error: 'Payment not found' });
  }

  // Update payment status
  payment.status = 'paid';
  payment.paid_at = new Date().toISOString();
  payments.set(paymentId, payment);

  console.log('Mock Pay Suite: Payment confirmed', paymentId);

  // Simulate webhook to callback URL
  if (payment.callback_url) {
    setTimeout(() => {
      const webhookPayload = generateWebhookPayload(paymentId, 'payment.success', payment);
      console.log('Mock Pay Suite: Sending webhook to', payment.callback_url);

      // In a real scenario, we would make an HTTP POST request here
      // For mock purposes, we just log it
      console.log('Webhook payload:', JSON.stringify(webhookPayload, null, 2));
    }, 1000);
  }

  res.json({
    status: 'success',
    message: 'Payment confirmed',
    payment_id: paymentId
  });
});

// Webhook endpoint (for testing webhook reception)
app.post('/api/v1/webhooks', (req, res) => {
  console.log('Mock Pay Suite: Received webhook (simulating Pay Suite sending to merchant)');
  console.log('Webhook payload:', req.body);

  // Verify signature (simplified for mock)
  const signature = req.headers['x-webhook-signature'];
  if (!signature) {
    console.warn('No signature in webhook');
  }

  res.status(200).json({ received: true });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'mock-pay-suite',
    payments: payments.size,
    version: '1.0.0'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    service: 'PaySuite Mock API',
    version: '1.0.0',
    endpoints: {
      create_payment: 'POST /api/v1/payments',
      get_payment: 'GET /api/v1/payments/:id',
      confirm_payment: 'POST /api/v1/payments/:id/confirm (test only)',
      webhooks: 'POST /api/v1/webhooks',
      health: 'GET /health'
    },
    documentation: 'Based on PaySuite API Documentation v1.0'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Mock Pay Suite API running on http://localhost:${PORT}`);
  console.log('Endpoints:');
  console.log(`  POST /api/v1/payments - Create payment`);
  console.log(`  GET  /api/v1/payments/:id - Get payment details`);
  console.log(`  POST /api/v1/payments/:id/confirm - Confirm payment (test only)`);
  console.log(`  POST /api/v1/webhooks - Receive webhooks`);
  console.log(`  GET  /health - Health check`);
});