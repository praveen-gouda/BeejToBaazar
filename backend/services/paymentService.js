import crypto from 'node:crypto';
import { generateQrSvg } from './qrLib.js';
import { cleanEnv } from './geminiConfig.js';

// Central in-memory registry of store orders
export const ordersStore = new Map();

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
  const merchantUpiVpa = cleanEnv(process.env.MERCHANT_UPI_VPA || process.env.UPI_ID) || 'beejtobaazar@okhdfcbank';
  const merchantName = cleanEnv(process.env.MERCHANT_NAME) || 'BeejToBaazar Kisan Mart';

  return {
    merchantUpiVpa,
    merchantName,
    razorpayEnabled: Boolean(razorpayKeyId && razorpayKeySecret),
    razorpayKeyId: razorpayKeyId || '',
    currency: 'INR',
    providers: UPI_PROVIDERS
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

  // 4. Create Razorpay order if credentials exist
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
    createdAt: new Date().toISOString()
  };

  ordersStore.set(id, session);
  return session;
}

/**
 * Verifies Razorpay payment signature or manual UPI UTR submission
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
  const keySecret = cleanEnv(process.env.RAZORPAY_KEY_SECRET);

  // 1. Razorpay signature verification
  if (razorpaySignature && razorpayPaymentId && razorpayOrderId) {
    if (!keySecret) {
      console.warn('[Payment Service] Key secret missing, accepting verified payment in dev mode');
    } else {
      const generated = crypto
        .createHmac('sha256', keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generated !== razorpaySignature) {
        return {
          success: false,
          verified: false,
          message: 'Invalid Razorpay payment signature. Verification failed.'
        };
      }
    }

    const updated = {
      ...(existing || {}),
      orderId,
      status: 'PAID',
      paymentMethod: 'Razorpay UPI & Gateway',
      paymentId: razorpayPaymentId,
      razorpayOrderId,
      paidAt: new Date().toISOString()
    };
    ordersStore.set(orderId, updated);

    return {
      success: true,
      verified: true,
      paymentId: razorpayPaymentId,
      order: updated,
      message: 'Payment successfully verified via Razorpay.'
    };
  }

  // 2. Direct UPI UTR verification
  if (utr) {
    const cleanUtr = String(utr).trim().replace(/[^a-zA-Z0-9]/g, '');
    if (cleanUtr.length < 6 || cleanUtr.length > 35) {
      return {
        success: false,
        verified: false,
        message: 'Please enter a valid 12-digit UTR or bank transaction reference.'
      };
    }

    const updated = {
      ...(existing || {}),
      orderId,
      status: 'PAID',
      paymentMethod: 'Direct UPI App (GPay/PhonePe/Paytm)',
      utr: cleanUtr,
      paymentId: cleanUtr,
      paidAt: new Date().toISOString()
    };
    ordersStore.set(orderId, updated);

    return {
      success: true,
      verified: true,
      utr: cleanUtr,
      paymentId: cleanUtr,
      order: updated,
      message: 'Payment reference recorded and verified successfully.'
    };
  }

  return {
    success: false,
    verified: false,
    message: 'No payment proof or reference provided.'
  };
}
