import crypto from 'node:crypto';
import { generateQrSvg } from './qrLib.js';
import { cleanEnv } from './geminiConfig.js';

// Central in-memory registry of store orders
export const ordersStore = new Map();

// Idempotency registry: tracks processed payment IDs to prevent duplicate confirmations
export const processedPayments = new Map();

/**
 * Registry of popular Indian UPI apps supported in YouPI-PG
 */
export const UPI_PROVIDERS = [
  {
    id: 'google-pay',
    name: 'Google Pay',
    shortName: 'GPay',
    packageName: 'com.google.android.apps.nbu.paisa.user',
    schemePrefix: 'gpay://upi/pay',
    brandColor: '#1a73e8',
    enabled: true
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    shortName: 'PhonePe',
    packageName: 'com.phonepe.app',
    schemePrefix: 'phonepe://pay',
    brandColor: '#5f259f',
    enabled: true
  },
  {
    id: 'paytm',
    name: 'Paytm UPI',
    shortName: 'Paytm',
    packageName: 'net.one97.paytm',
    schemePrefix: 'paytmmp://pay',
    brandColor: '#00b9f5',
    enabled: true
  },
  {
    id: 'bhim',
    name: 'BHIM UPI',
    shortName: 'BHIM',
    packageName: 'in.org.npci.upiapp',
    schemePrefix: 'upi://pay',
    brandColor: '#00796b',
    enabled: true
  },
  {
    id: 'cred',
    name: 'CRED UPI',
    shortName: 'CRED',
    packageName: 'com.dreamplug.androidapp',
    schemePrefix: 'cred://pay',
    brandColor: '#121212',
    enabled: true
  }
];

export function getPaymentConfig() {
  const razorpayKeyId = cleanEnv(process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID);
  const razorpayKeySecret = cleanEnv(process.env.RAZORPAY_KEY_SECRET);
  const razorpayWebhookSecret = cleanEnv(process.env.RAZORPAY_WEBHOOK_SECRET);
  const merchantUpiVpa = cleanEnv(process.env.MERCHANT_UPI_VPA || process.env.UPI_ID) || 'beejtobaazar@okhdfcbank';
  const merchantName = cleanEnv(process.env.MERCHANT_NAME) || 'BeejToBaazar Kisan Mart';

  const isConfigured = Boolean(razorpayKeyId && razorpayKeySecret);

  return {
    merchantUpiVpa,
    merchantName,
    razorpayEnabled: isConfigured,
    razorpayKeyId: razorpayKeyId || '',
    webhookConfigured: Boolean(razorpayWebhookSecret),
    currency: 'INR',
    providers: UPI_PROVIDERS,
    statusNote: isConfigured 
      ? 'Razorpay verified merchant gateway active' 
      : 'Razorpay credentials missing. Please configure RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel environment variables.'
  };
}

/**
 * Builds canonical NPCI UPI URI string
 */
export function buildUpiUri({ payeeVpa, payeeName, amount, orderId, note }) {
  const cleanVpa = String(payeeVpa || '').trim();
  const cleanName = String(payeeName || 'BeejToBaazar').trim();
  const amountStr = Number(amount || 0).toFixed(2);
  const txnNote = String(note || orderId || 'Agri Fertilizers Order').slice(0, 50);

  const params = new URLSearchParams();
  params.set('pa', cleanVpa);
  params.set('pn', cleanName);
  params.set('am', amountStr);
  params.set('cu', 'INR');
  if (orderId) params.set('tr', orderId);
  params.set('tn', txnNote);

  return `upi://pay?${params.toString()}`;
}

/**
 * Builds Android Intent URI for direct app launch
 */
export function buildAndroidIntentUri(upiUri, packageName) {
  const query = upiUri.split('?')[1] || '';
  return `intent://pay?${query}#Intent;scheme=upi;package=${packageName};end`;
}

/**
 * Creates Razorpay Order via REST API with HTTP Basic Auth
 */
export async function createRazorpayOrder({ amount, currency = 'INR', receipt, notes = {} }) {
  const keyId = cleanEnv(process.env.RAZORPAY_KEY_ID || process.env.VITE_RAZORPAY_KEY_ID);
  const keySecret = cleanEnv(process.env.RAZORPAY_KEY_SECRET);

  if (!keyId || !keySecret) {
    console.warn('[Razorpay API] Cannot create order: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not configured.');
    return null;
  }

  const amountPaise = Math.round(Number(amount) * 100);
  const authHeader = 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64');

  try {
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency,
        receipt: receipt.slice(0, 40),
        notes
      })
    });

    if (!res.ok) {
      const errText = await res.text();
      console.warn('[Razorpay API] Order creation returned HTTP ' + res.status + ':', errText);
      return null;
    }

    const data = await res.json();
    return {
      orderId: data.id,
      amount: data.amount,
      currency: data.currency,
      keyId
    };
  } catch (err) {
    console.warn('[Razorpay API] Order creation error:', err.message);
    return null;
  }
}

/**
 * Creates unified payment session with UPI Intent links, QR SVG, and optional Razorpay Order
 */
export async function createPaymentSession({
  orderId,
  amount,
  farmerName,
  farmerPhone,
  deliveryAddress,
  items = []
}) {
  const id = orderId || `ORD-KISAN-${Date.now()}`;
  
  // Prevent duplicate order sessions if one already exists
  if (ordersStore.has(id)) {
    const existing = ordersStore.get(id);
    if (existing.status === 'PAID') {
      return existing;
    }
  }

  const config = getPaymentConfig();
  const numericAmount = Number(amount || 0);

  // 1. Generate canonical UPI URI
  const upiUri = buildUpiUri({
    payeeVpa: config.merchantUpiVpa,
    payeeName: config.merchantName,
    amount: numericAmount,
    orderId: id,
    note: `Fertilizers #${id.slice(-6)}`
  });

  // 2. Generate SVG QR Code
  const qrSvg = generateQrSvg(upiUri, 260);

  // 3. Generate App Deep Links for Android & Mobile
  const upiApps = UPI_PROVIDERS.map(p => {
    return {
      id: p.id,
      name: p.name,
      shortName: p.shortName,
      brandColor: p.brandColor,
      packageName: p.packageName,
      intentUri: buildAndroidIntentUri(upiUri, p.packageName),
      directUri: p.schemePrefix ? `${p.schemePrefix}?${upiUri.split('?')[1]}` : upiUri
    };
  });

  // 4. Create authentic Razorpay order if credentials exist
  let razorpaySession = null;
  if (config.razorpayEnabled) {
    razorpaySession = await createRazorpayOrder({
      amount: numericAmount,
      currency: 'INR',
      receipt: id,
      notes: {
        farmerName: farmerName || 'Kisan',
        farmerPhone: farmerPhone || '',
        orderId: id
      }
    });
  }

  const session = {
    orderId: id,
    amount: numericAmount,
    currency: 'INR',
    merchantVpa: config.merchantUpiVpa,
    merchantName: config.merchantName,
    upiUri,
    qrSvg,
    upiApps,
    razorpay: razorpaySession || (config.razorpayKeyId ? { keyId: config.razorpayKeyId, amount: Math.round(numericAmount * 100), currency: 'INR' } : null),
    farmerName: farmerName || 'Kisan',
    farmerPhone: farmerPhone || '',
    deliveryAddress: deliveryAddress || '',
    items,
    status: 'PENDING_PAYMENT',
    paymentStatus: 'PENDING',
    createdAt: new Date().toISOString()
  };

  ordersStore.set(id, session);
  return session;
}

/**
 * Verifies Razorpay payment signature or manual UPI UTR submission
 * 
 * CRITICAL BUSINESS RULES:
 * 1. An order is ONLY marked as 'PAID' when a valid HMAC-SHA256 signature is verified or confirmed via webhook.
 * 2. Manual UTR submission marks the order as 'UNDER_VERIFICATION' (NEVER 'PAID').
 * 3. Duplicate payments are intercepted and rejected.
 */
export function verifyPaymentTransaction({
  orderId,
  paymentMethod = 'UPI',
  razorpayPaymentId,
  razorpayOrderId,
  razorpaySignature,
  utr
}) {
  const existing = ordersStore.get(orderId);

  // Guard: Check if order already paid to prevent duplicate processing
  if (existing && existing.status === 'PAID') {
    return {
      success: true,
      verified: true,
      duplicate: true,
      order: existing,
      paymentId: existing.paymentId,
      message: 'This order has already been verified and paid.'
    };
  }

  const keySecret = cleanEnv(process.env.RAZORPAY_KEY_SECRET);

  // 1. Genuine Razorpay signature verification
  if (razorpaySignature && razorpayPaymentId && razorpayOrderId) {
    if (!keySecret) {
      return {
        success: false,
        verified: false,
        status: 'PAYMENT_FAILED',
        message: 'Razorpay secret key is not configured on the server. Contact administrator.'
      };
    }

    // Verify HMAC-SHA256 signature
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      const failedOrder = {
        ...(existing || {}),
        orderId,
        status: 'PAYMENT_FAILED',
        paymentStatus: 'FAILED',
        failureReason: 'Signature mismatch',
        failedAt: new Date().toISOString()
      };
      if (existing) ordersStore.set(orderId, failedOrder);

      return {
        success: false,
        verified: false,
        status: 'PAYMENT_FAILED',
        message: 'Invalid Razorpay payment signature. Payment cannot be verified.'
      };
    }

    // Guard: Prevent replay/duplicate paymentId reuse across different orders
    if (processedPayments.has(razorpayPaymentId) && processedPayments.get(razorpayPaymentId) !== orderId) {
      return {
        success: false,
        verified: false,
        status: 'PAYMENT_FAILED',
        message: 'Duplicate payment detected: This payment transaction has already been applied to another order.'
      };
    }

    // Mark order as PAID
    const confirmedOrder = {
      ...(existing || {}),
      orderId,
      status: 'PAID',
      paymentStatus: 'CONFIRMED',
      orderStatus: 'Confirmed - Preparing Farm Delivery',
      paymentMethod: 'Razorpay Verified Gateway',
      paymentId: razorpayPaymentId,
      razorpayOrderId,
      paidAt: new Date().toISOString()
    };

    ordersStore.set(orderId, confirmedOrder);
    processedPayments.set(razorpayPaymentId, orderId);

    return {
      success: true,
      verified: true,
      status: 'PAID',
      paymentId: razorpayPaymentId,
      order: confirmedOrder,
      message: 'Payment successfully verified via Razorpay.'
    };
  }

  // 2. Direct UPI UTR submission
  // IMPORTANT: NEVER mark order as PAID simply because a user enters a UTR number.
  // UTR submission sets status to 'UNDER_VERIFICATION' awaiting bank clearance.
  if (utr) {
    const cleanUtr = String(utr).trim().replace(/[^a-zA-Z0-9]/g, '');
    if (cleanUtr.length < 6 || cleanUtr.length > 35) {
      return {
        success: false,
        verified: false,
        status: 'INVALID_REFERENCE',
        message: 'Please enter a valid 12-digit UTR or bank transaction reference number.'
      };
    }

    // Check if this UTR was already submitted for another order
    if (processedPayments.has(cleanUtr) && processedPayments.get(cleanUtr) !== orderId) {
      return {
        success: false,
        verified: false,
        status: 'DUPLICATE_REFERENCE',
        message: 'This UTR reference has already been submitted for another order.'
      };
    }

    const underVerificationOrder = {
      ...(existing || {}),
      orderId,
      status: 'UNDER_VERIFICATION',
      paymentStatus: 'PENDING_BANK_CLEARANCE',
      orderStatus: 'Awaiting Bank Verification of UTR',
      paymentMethod: 'Direct UPI App (UTR Submitted)',
      utr: cleanUtr,
      paymentId: cleanUtr,
      submittedAt: new Date().toISOString()
    };

    ordersStore.set(orderId, underVerificationOrder);
    processedPayments.set(cleanUtr, orderId);

    return {
      success: true,
      verified: false,
      pendingVerification: true,
      status: 'UNDER_VERIFICATION',
      utr: cleanUtr,
      order: underVerificationOrder,
      message: 'UTR reference recorded. Your order is under manual verification with our bank before dispatch.'
    };
  }

  return {
    success: false,
    verified: false,
    status: 'NO_PROOF_PROVIDED',
    message: 'No payment proof or reference provided.'
  };
}

/**
 * Verifies and processes incoming Razorpay Webhook events
 */
export function handleRazorpayWebhook({ rawBody, signature, event, payload }) {
  const webhookSecret = cleanEnv(process.env.RAZORPAY_WEBHOOK_SECRET);

  if (!webhookSecret) {
    console.warn('[Payment Webhook] RAZORPAY_WEBHOOK_SECRET is not configured.');
    return {
      success: false,
      message: 'Webhook secret not configured on server.'
    };
  }

  if (!signature || !rawBody) {
    return {
      success: false,
      message: 'Missing webhook signature or raw payload.'
    };
  }

  // Verify webhook signature with HMAC-SHA256
  const expectedSignature = crypto
    .createHmac('sha256', webhookSecret)
    .update(rawBody)
    .digest('hex');

  if (expectedSignature !== signature) {
    console.warn('[Payment Webhook] Signature verification failed.');
    return {
      success: false,
      message: 'Invalid webhook signature.'
    };
  }

  const paymentEntity = payload?.payment?.entity;
  const orderEntity = payload?.order?.entity;
  const orderId = paymentEntity?.notes?.orderId || orderEntity?.receipt || paymentEntity?.description;

  console.info(`[Payment Webhook] Received valid event "${event}" for order "${orderId}"`);

  if (!orderId) {
    return { success: true, message: 'Event verified, no matching orderId note found.' };
  }

  const existing = ordersStore.get(orderId);

  if (event === 'payment.captured' || event === 'order.paid') {
    // Prevent duplicate processing
    if (existing && existing.status === 'PAID') {
      return { success: true, message: 'Order was already marked PAID.' };
    }

    const updated = {
      ...(existing || {}),
      orderId,
      status: 'PAID',
      paymentStatus: 'CONFIRMED',
      orderStatus: 'Confirmed via Razorpay Webhook',
      paymentMethod: 'Razorpay Gateway (Webhook Confirmed)',
      paymentId: paymentEntity?.id || 'WEBHOOK-' + Date.now(),
      paidAt: new Date().toISOString()
    };

    ordersStore.set(orderId, updated);
    if (paymentEntity?.id) {
      processedPayments.set(paymentEntity.id, orderId);
    }

    return {
      success: true,
      message: `Order ${orderId} marked as PAID via webhook.`
    };
  }

  if (event === 'payment.failed') {
    if (existing && existing.status !== 'PAID') {
      const updated = {
        ...existing,
        status: 'PAYMENT_FAILED',
        paymentStatus: 'FAILED',
        orderStatus: 'Payment Failed',
        failureReason: paymentEntity?.error_description || 'Payment rejected by bank',
        failedAt: new Date().toISOString()
      };
      ordersStore.set(orderId, updated);
    }
    return { success: true, message: `Payment failure recorded for order ${orderId}.` };
  }

  return { success: true, message: `Webhook event ${event} acknowledged.` };
}

export default {
  ordersStore,
  processedPayments,
  getPaymentConfig,
  buildUpiUri,
  buildAndroidIntentUri,
  createRazorpayOrder,
  createPaymentSession,
  verifyPaymentTransaction,
  handleRazorpayWebhook
};
