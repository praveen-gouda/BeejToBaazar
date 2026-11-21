import React, { useState } from 'react';
import { 
  X, 
  CheckCircle2, 
  Copy, 
  Check, 
  ShieldCheck, 
  Smartphone, 
  QrCode, 
  CreditCard, 
  ArrowRight, 
  Sparkles, 
  Lock, 
  Loader2,
  Clock,
  AlertCircle,
  RefreshCw,
  FileCheck
} from 'lucide-react';
import { verifyPayment } from '../../api/client';

export default function UpiPaymentModal({
  isOpen,
  onClose,
  session,
  order,
  onPaymentSuccess
}) {
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [utrInput, setUtrInput] = useState('');
  const [activeTab, setActiveTab] = useState('upi'); // 'upi' | 'razorpay'
  
  // Explicit Payment States: 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'UNDER_VERIFICATION' | 'FAILED'
  const [paymentState, setPaymentState] = useState('PENDING');
  const [paymentResultData, setPaymentResultData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen || !session) return null;

  const totalAmount = session.amount || order?.totalAmount || 0;
  const orderId = session.orderId || order?.orderId || 'ORD-KISAN';
  const merchantVpa = session.merchantVpa || 'beejtobaazar@okhdfcbank';
  const merchantName = session.merchantName || 'BeejToBaazar Kisan Mart';
  const upiUri = session.upiUri || '';
  const qrSvg = session.qrSvg || '';
  const upiApps = session.upiApps || [];
  const isRazorpayConfigured = Boolean(session.razorpay?.keyId && session.razorpay?.keyId.startsWith('rzp_'));

  const handleCopyVpa = () => {
    navigator.clipboard?.writeText(merchantVpa);
    setCopiedVpa(true);
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  const handleCopyAmount = () => {
    navigator.clipboard?.writeText(String(totalAmount));
    setCopiedAmount(true);
    setTimeout(() => setCopiedAmount(false), 2000);
  };

  // Launch Razorpay standard checkout
  const handleLaunchRazorpay = () => {
    if (!isRazorpayConfigured) {
      setErrorMessage(
        'Razorpay merchant credentials are not configured on this deployment. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel environment variables, or use direct UPI Apps / QR Code.'
      );
      return;
    }

    setPaymentState('PROCESSING');
    setErrorMessage('');

    const loadScript = () => {
      return new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };

    loadScript().then((loaded) => {
      if (!loaded || !window.Razorpay) {
        setPaymentState('FAILED');
        setErrorMessage('Failed to load Razorpay checkout script. Please check your internet connection or pay with UPI.');
        return;
      }

      const options = {
        key: session.razorpay.keyId,
        amount: session.razorpay.amount || Math.round(totalAmount * 100),
        currency: 'INR',
        name: 'BeejToBaazar',
        description: `Fertilizer Order ${orderId}`,
        image: '/images/products/kavach-pro.jpg',
        order_id: session.razorpay.orderId || undefined,
        prefill: {
          name: session.farmerName || 'Kisan Farmer',
          contact: session.farmerPhone || '+91 98234 56789'
        },
        theme: {
          color: '#15803d'
        },
        handler: async function (response) {
          try {
            setPaymentState('PROCESSING');
            const res = await verifyPayment({
              orderId,
              paymentMethod: 'Razorpay Verified Gateway',
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature
            });

            if (res.success && res.verified) {
              setPaymentState('SUCCESS');
              setPaymentResultData(res.order || { ...order, orderId, paymentId: response.razorpay_payment_id });
            } else {
              setPaymentState('FAILED');
              setErrorMessage(res.message || 'Razorpay payment signature verification failed.');
            }
          } catch (err) {
            setPaymentState('FAILED');
            setErrorMessage(err.message || 'Verification service error.');
          }
        },
        modal: {
          ondismiss: function () {
            if (paymentState === 'PROCESSING') {
              setPaymentState('PENDING');
            }
          }
        }
      };

      try {
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp) {
          setPaymentState('FAILED');
          setErrorMessage(resp.error?.description || 'Payment was declined by your bank or card issuer.');
        });
        rzp.open();
      } catch (err) {
        setPaymentState('FAILED');
        setErrorMessage(err.message || 'Unable to open Razorpay gateway.');
      }
    });
  };

  // Submit UTR reference for manual verification
  // RULE: NEVER marks as paid simply because user enters a UTR number.
  const handleVerifyUtr = async (e) => {
    e.preventDefault();
    const cleanUtr = utrInput.trim();
    if (!cleanUtr || cleanUtr.length < 6) {
      setErrorMessage('Please enter a valid 12-digit UTR or bank reference number.');
      return;
    }

    setPaymentState('PROCESSING');
    setErrorMessage('');

    try {
      const res = await verifyPayment({
        orderId,
        paymentMethod: 'Direct UPI App',
        utr: cleanUtr
      });

      if (res.success) {
        // Mark as UNDER_VERIFICATION (never auto-paid)
        setPaymentState('UNDER_VERIFICATION');
        setPaymentResultData(res.order || { ...order, orderId, utr: cleanUtr, status: 'UNDER_VERIFICATION' });
      } else {
        setPaymentState('FAILED');
        setErrorMessage(res.message || 'Invalid transaction reference provided.');
      }
    } catch (err) {
      setPaymentState('FAILED');
      setErrorMessage(err.message || 'Verification service connection failed.');
    }
  };

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header Strip */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-agri-800 via-agri-700 to-emerald-700 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg font-display">BeejToBaazar Fast Pay</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950 uppercase tracking-wider">
                  UPI 2.0
                </span>
              </div>
              <p className="text-xs text-emerald-100 flex items-center gap-1.5 mt-0.5">
                <span>Order #{orderId.slice(-8)}</span>
                <span>•</span>
                <span className="font-bold text-white">₹{totalAmount}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition"
            aria-label="Close payment modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* STATE 1: PROCESSING */}
        {paymentState === 'PROCESSING' && (
          <div className="p-10 text-center space-y-4 my-auto">
            <Loader2 className="w-12 h-12 text-agri-600 animate-spin mx-auto" />
            <h4 className="font-bold text-base text-slate-900 font-display">
              Verifying Payment with Bank Gateway...
            </h4>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Please do not close this window or navigate back. Securely verifying transaction reference.
            </p>
          </div>
        )}

        {/* STATE 2: SUCCESS (Confirmed Payment) */}
        {paymentState === 'SUCCESS' && (
          <div className="p-6 sm:p-8 text-center space-y-5 my-auto animate-fadeIn">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-glow">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold uppercase tracking-wider">
                Payment Confirmed
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-slate-900 font-display mt-2">
                Payment Successful & Order Confirmed!
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Your payment of <strong>₹{totalAmount}</strong> was authenticated via Razorpay.
              </p>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Order Reference:</span>
                <span className="font-mono font-bold text-slate-800">{orderId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment ID:</span>
                <span className="font-mono text-emerald-700">{paymentResultData?.paymentId || 'RAZORPAY-CONFIRMED'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Dispatch Status:</span>
                <span className="font-semibold text-agri-700">Dispatches within 24 Hours</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onPaymentSuccess?.(paymentResultData);
                onClose();
              }}
              className="w-full py-3 bg-agri-600 hover:bg-agri-700 text-white rounded-xl font-bold text-sm shadow-glow transition"
            >
              Done & View Order
            </button>
          </div>
        )}

        {/* STATE 3: UNDER_VERIFICATION (UTR submitted, not marked as paid) */}
        {paymentState === 'UNDER_VERIFICATION' && (
          <div className="p-6 sm:p-8 text-center space-y-5 my-auto animate-fadeIn">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto border-2 border-amber-300">
              <Clock className="w-8 h-8" />
            </div>
            <div>
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold uppercase tracking-wider">
                Under Bank Verification
              </span>
              <h4 className="text-xl sm:text-2xl font-black text-slate-900 font-display mt-2">
                UTR Reference Submitted
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Your order is registered under reference <strong>#{orderId.slice(-8)}</strong>. As per compliance, payment is verified against receiving bank statements before dispatch.
              </p>
            </div>

            <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-amber-800">Submitted UTR:</span>
                <span className="font-mono font-bold text-amber-950">{utrInput}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-800">Payable Amount:</span>
                <span className="font-bold text-emerald-700">₹{totalAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-amber-800">Verification Timeline:</span>
                <span className="font-semibold text-slate-800">1–3 hours during banking hours</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onPaymentSuccess?.(paymentResultData);
                onClose();
              }}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm shadow-sm transition"
            >
              Acknowledge & Continue
            </button>
          </div>
        )}

        {/* STATE 4: FAILED */}
        {paymentState === 'FAILED' && (
          <div className="p-6 sm:p-8 text-center space-y-5 my-auto animate-fadeIn">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto border-2 border-red-300">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div>
              <span className="px-3 py-1 rounded-full bg-red-100 text-red-800 text-[11px] font-bold uppercase tracking-wider">
                Payment Incomplete
              </span>
              <h4 className="text-xl font-black text-slate-900 font-display mt-2">
                Payment Verification Failed
              </h4>
              <p className="text-xs sm:text-sm text-red-600 mt-1">
                {errorMessage || 'Unable to confirm transaction. No amount has been deducted.'}
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setPaymentState('PENDING');
                  setErrorMessage('');
                }}
                className="flex-1 py-3 bg-agri-600 hover:bg-agri-700 text-white rounded-xl font-bold text-xs shadow-sm transition flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry Payment</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 border border-slate-300 text-slate-700 rounded-xl font-bold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* STATE 5: PENDING (Default Selection View) */}
        {paymentState === 'PENDING' && (
          <>
            {/* Tab Selection */}
            <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 shrink-0">
              <button
                type="button"
                onClick={() => { setActiveTab('upi'); setErrorMessage(''); }}
                className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 border-b-2 transition ${
                  activeTab === 'upi'
                    ? 'border-agri-600 text-agri-800 bg-white shadow-xs'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-4 h-4 text-agri-600" />
                <span>UPI Apps & QR Code</span>
              </button>
              <button
                type="button"
                onClick={() => { setActiveTab('razorpay'); setErrorMessage(''); }}
                className={`flex-1 py-3 px-4 flex items-center justify-center gap-2 border-b-2 transition ${
                  activeTab === 'razorpay'
                    ? 'border-agri-600 text-agri-800 bg-white shadow-xs'
                    : 'border-transparent hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Razorpay Gateway</span>
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
              {activeTab === 'upi' ? (
                <>
                  {/* Mobile 1-Tap UPI Apps Section */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5 font-display">
                        <Smartphone className="w-4 h-4 text-agri-600" />
                        <span>Pay with your UPI App</span>
                      </h4>
                      <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/60">
                        Instant 1-Tap
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {/* Google Pay */}
                      <a
                        href={upiApps.find(a => a.id === 'google-pay')?.intentUri || upiUri}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 bg-white shadow-xs transition group text-center active:scale-95"
                      >
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center font-bold text-blue-600 text-xs mb-1 group-hover:scale-110 transition">
                          GPay
                        </div>
                        <span className="text-xs font-bold text-slate-800">Google Pay</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">1-Tap Pay</span>
                      </a>

                      {/* PhonePe */}
                      <a
                        href={upiApps.find(a => a.id === 'phonepe')?.intentUri || upiUri}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 hover:border-purple-400 hover:bg-purple-50/40 bg-white shadow-xs transition group text-center active:scale-95"
                      >
                        <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center font-bold text-purple-600 text-xs mb-1 group-hover:scale-110 transition">
                          Pe
                        </div>
                        <span className="text-xs font-bold text-slate-800">PhonePe</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">1-Tap Pay</span>
                      </a>

                      {/* Paytm */}
                      <a
                        href={upiApps.find(a => a.id === 'paytm')?.intentUri || upiUri}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 hover:border-sky-400 hover:bg-sky-50/40 bg-white shadow-xs transition group text-center active:scale-95"
                      >
                        <div className="w-8 h-8 rounded-full bg-sky-50 flex items-center justify-center font-bold text-sky-600 text-xs mb-1 group-hover:scale-110 transition">
                          Paytm
                        </div>
                        <span className="text-xs font-bold text-slate-800">Paytm UPI</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">1-Tap Pay</span>
                      </a>

                      {/* BHIM UPI */}
                      <a
                        href={upiApps.find(a => a.id === 'bhim')?.intentUri || upiUri}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 bg-white shadow-xs transition group text-center active:scale-95"
                      >
                        <div className="w-8 h-8 rounded-full bg-teal-50 flex items-center justify-center font-bold text-teal-700 text-xs mb-1 group-hover:scale-110 transition">
                          BHIM
                        </div>
                        <span className="text-xs font-bold text-slate-800">BHIM UPI</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Official NPCI</span>
                      </a>

                      {/* CRED */}
                      <a
                        href={upiApps.find(a => a.id === 'cred')?.intentUri || upiUri}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-slate-200 hover:border-slate-400 hover:bg-slate-50 bg-white shadow-xs transition group text-center active:scale-95"
                      >
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs mb-1 group-hover:scale-110 transition">
                          CRED
                        </div>
                        <span className="text-xs font-bold text-slate-800">CRED UPI</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">Cashback Pay</span>
                      </a>

                      {/* Any Default UPI Chooser */}
                      <a
                        href={upiUri}
                        className="flex flex-col items-center justify-center p-3 rounded-2xl border border-agri-300 hover:border-agri-500 bg-agri-50/60 hover:bg-agri-100/50 shadow-xs transition group text-center active:scale-95"
                      >
                        <div className="w-8 h-8 rounded-full bg-agri-600 text-white flex items-center justify-center font-bold text-xs mb-1 group-hover:scale-110 transition">
                          UPI
                        </div>
                        <span className="text-xs font-bold text-agri-950">Any UPI App</span>
                        <span className="text-[10px] text-agri-700 mt-0.5">Choose App</span>
                      </a>
                    </div>
                  </div>

                  {/* Dynamic Vector SVG QR Code Section */}
                  <div className="bg-slate-50 border border-slate-200 rounded-3xl p-4 sm:p-5 flex flex-col items-center text-center space-y-3">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-agri-700" />
                      <span className="text-xs font-bold text-slate-800 font-display">
                        Scan QR with any Camera or UPI App
                      </span>
                    </div>

                    <div 
                      className="w-52 h-52 sm:w-56 sm:h-56 bg-white p-3 rounded-2xl border-2 border-agri-200 shadow-md flex items-center justify-center overflow-hidden"
                      dangerouslySetInnerHTML={{ __html: qrSvg }}
                    />

                    <div className="w-full space-y-2 pt-1 text-xs">
                      {/* Copyable VPA */}
                      <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200">
                        <div className="text-left">
                          <span className="text-[10px] text-slate-400 uppercase block font-semibold">Merchant UPI VPA</span>
                          <strong className="text-slate-800 font-mono text-xs">{merchantVpa}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyVpa}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                        >
                          {copiedVpa ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedVpa ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      {/* Copyable Amount */}
                      <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200">
                        <div className="text-left">
                          <span className="text-[10px] text-slate-400 uppercase block font-semibold">Exact Amount</span>
                          <strong className="text-emerald-700 font-bold text-sm">₹{totalAmount}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={handleCopyAmount}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                        >
                          {copiedAmount ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedAmount ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* UTR / Reference Entry Box */}
                  <form onSubmit={handleVerifyUtr} className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <label htmlFor="utrInput" className="text-xs font-bold text-amber-950 flex items-center gap-1.5 font-display">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        <span>Already paid via QR/UPI? Enter Bank Reference (UTR)</span>
                      </label>
                      <span className="text-[10px] text-amber-700 font-medium">12-digit number</span>
                    </div>

                    <div className="flex gap-2">
                      <input
                        id="utrInput"
                        type="text"
                        value={utrInput}
                        onChange={(e) => setUtrInput(e.target.value)}
                        placeholder="e.g. 432109876543 or 12-digit Ref ID"
                        className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-amber-300 focus:bg-white bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
                      />
                      <button
                        type="submit"
                        disabled={!utrInput.trim()}
                        className="px-4 py-2.5 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs shadow-sm transition disabled:opacity-50 shrink-0 inline-flex items-center gap-1.5"
                      >
                        <FileCheck className="w-3.5 h-3.5" />
                        <span>Submit UTR</span>
                      </button>
                    </div>

                    <p className="text-[10px] text-amber-800 leading-relaxed">
                      * Submitting a UTR records your order under manual verification. Orders are dispatched once cleared by our bank.
                    </p>

                    {errorMessage && (
                      <p className="text-[11px] font-bold text-red-600">{errorMessage}</p>
                    )}
                  </form>
                </>
              ) : (
                /* Razorpay Gateway Tab */
                <div className="space-y-4 text-center py-4">
                  <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200 shadow-sm">
                    <CreditCard className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-base text-slate-900 font-display">
                      Razorpay Verified Checkout
                    </h4>
                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                      Pay securely via UPI Apps, Debit/Credit Cards, Net Banking, or Kisan Credit Card through Razorpay Gateway.
                    </p>
                  </div>

                  {!isRazorpayConfigured && (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-left text-xs text-amber-900 space-y-1.5">
                      <strong className="block font-bold flex items-center gap-1.5 text-amber-950 font-display">
                        <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                        <span>Razorpay Merchant Onboarding Note:</span>
                      </strong>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        To enable direct Razorpay Gateway checkout, configure <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> in your Vercel Project Settings. You can currently complete your purchase instantly using the <strong>UPI Apps & QR Code</strong> tab.
                      </p>
                    </div>
                  )}

                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-left text-xs space-y-2 max-w-sm mx-auto">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Amount Payable:</span>
                      <strong className="text-emerald-700 font-bold text-sm">₹{totalAmount}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Order Reference:</span>
                      <span className="font-mono text-slate-800">{orderId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Encryption:</span>
                      <span className="text-emerald-600 font-semibold">256-Bit Bank Grade SSL</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleLaunchRazorpay}
                    className="w-full max-w-sm mx-auto py-3 px-5 rounded-2xl bg-gradient-to-r from-agri-700 via-agri-600 to-emerald-600 hover:from-agri-800 hover:to-emerald-700 text-white font-bold text-sm shadow-glow transition flex items-center justify-center gap-2 active:scale-95"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Pay ₹{totalAmount} with Razorpay</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {errorMessage && (
                    <p className="text-xs font-bold text-red-600 max-w-sm mx-auto">{errorMessage}</p>
                  )}
                </div>
              )}
            </div>

            {/* Footer Security Badges */}
            <div className="p-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 shrink-0 px-5">
              <span className="flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-emerald-600" />
                <span>NPCI Unified Payments Interface</span>
              </span>
              <span className="font-medium text-slate-600">Zero Gateway Surcharge</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
