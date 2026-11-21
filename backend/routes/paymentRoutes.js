import express from 'express';
import {
  getPaymentConfig,
  createPaymentSession,
  verifyPaymentTransaction,
  handleRazorpayWebhook,
  ordersStore
} from '../services/paymentService.js';

const router = express.Router();

/**
 * GET /api/payment/config
 * Retrieves public payment settings (Merchant UPI VPA, Razorpay Key, supported apps, and status note)
 */
router.get('/config', (req, res) => {
  try {
    const config = getPaymentConfig();
    res.json({
      success: true,
      ...config
    });
  } catch (error) {
    console.error('[Payment API] Config error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve payment configuration.' });
  }
});

/**
 * POST /api/payment/create-order
 * Creates a payment session with dynamic UPI QR SVG, deep links, and Razorpay Order
 */
router.post('/create-order', async (req, res) => {
  try {
    const { items, deliveryAddress, farmerName, farmerPhone, amount, orderId } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart items are required to create payment order.' });
    }

    const calculatedAmount = amount || items.reduce((sum, i) => sum + (Number(i.price) * (Number(i.quantity) || 1)), 0);

    const session = await createPaymentSession({
      orderId,
      amount: calculatedAmount,
      farmerName,
      farmerPhone,
      deliveryAddress,
      items
    });

    res.status(201).json({
      success: true,
      message: 'Payment session created successfully.',
      session
    });
  } catch (error) {
    console.error('[Payment API] Create order error:', error);
    res.status(500).json({ success: false, message: 'Failed to initialize payment session.' });
  }
});

/**
 * POST /api/payment/verify
 * Verifies Razorpay payment signature or user-submitted UPI UTR reference
 * Enforces rule: UTR submissions are UNDER_VERIFICATION, not marked PAID.
 */
router.post('/verify', (req, res) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, utr, paymentMethod } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required.' });
    }

    const result = verifyPaymentTransaction({
      orderId,
      paymentMethod,
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
      utr
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error('[Payment API] Verify error:', error);
    res.status(500).json({ success: false, message: 'Payment verification failed.' });
  }
});

/**
 * POST /api/payment/webhook
 * Razorpay webhook handler for real-time payment confirmation events
 */
router.post('/webhook', (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body);
    const event = req.body?.event;
    const payload = req.body?.payload;

    if (!signature) {
      return res.status(400).json({ success: false, message: 'Missing X-Razorpay-Signature header' });
    }

    const result = handleRazorpayWebhook({
      rawBody,
      signature,
      event,
      payload
    });

    if (!result.success) {
      return res.status(400).json(result);
    }

    res.json(result);
  } catch (error) {
    console.error('[Payment API] Webhook error:', error);
    res.status(500).json({ success: false, message: 'Webhook processing failed.' });
  }
});

/**
 * GET /api/payment/order/:id
 * Fetches order & payment status
 */
router.get('/order/:id', (req, res) => {
  try {
    const order = ordersStore.get(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to retrieve order status.' });
  }
});

export default router;
