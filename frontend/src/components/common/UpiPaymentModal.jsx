import React, { useState, useEffect } from 'react';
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
  ExternalLink,
  Sparkles,
  Lock,
  Loader2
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
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState('');
  const [activeTab, setActiveTab] = useState('upi'); // 'upi' | 'razorpay'

  if (!isOpen || !session) return null;

  const totalAmount = session.amount || order?.totalAmount || 0;
  const orderId = session.orderId || order?.orderId || 'ORD-KISAN';
  const merchantVpa = session.merchantVpa || 'beejtobaazar@okhdfcbank';
  const merchantName = session.merchantName || 'BeejToBaazar Kisan Mart';
  const upiUri = session.upiUri || '';
  const qrSvg = session.qrSvg || '';
  const upiApps = session.upiApps || [];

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
    const keyId = session.razorpay?.keyId || 'rzp_test_beejtobaazar';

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
        setVerifyError('Razorpay checkout could not be loaded. Please pay via UPI QR/Apps.');
        return;
      }

      const options = {
        key: keyId,
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        name: 'BeejToBaazar',
        description: `Fertilizers Order ${orderId}`,
        image: '/images/products/kavach-pro.jpg',
        order_id: session.razorpay?.orderId,
        prefill: {
          name: session.farmerName || 'Kisan Farmer',
          contact: session.farmerPhone || '+91 98234 56789'
        },
        theme: {
          color: '#15803d'
        },
        handler: async function (response) {
          setIsVerifying(true);
          setVerifyError('');
          try {
            const res = await verifyPayment({
              orderId,
              paymentMethod: 'Razorpay UPI & Gateway',
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature
            });
            if (res.success) {
              onPaymentSuccess?.(res.order || { ...order, orderId, paymentId: response.razorpay_payment_id });
            } else {
              setVerifyError(res.message || 'Payment verification failed.');
            }
          } catch (err) {
            setVerifyError(err.message || 'Error communicating with verification server.');
          } finally {
            setIsVerifying(false);
          }
        },
        modal: {
          ondismiss: function () {
            console.log('Razorpay modal dismissed');
          }
        }
      };

      try {
        const rzp = new window.Razorpay(options);
        rzp.open();
      } catch (err) {
        console.warn('Razorpay open failed:', err);
        setVerifyError('Razorpay test gateway mock mode: Please submit UTR or test payment.');
      }
    });
  };

  // Verify user-submitted UTR reference
  const handleVerifyUtr = async (e) => {
    e.preventDefault();
    if (!utrInput.trim()) {
      setVerifyError('Please enter the 12-digit UPI reference (UTR) from your banking app.');
      return;
    }

    setIsVerifying(true);
    setVerifyError('');

    try {
      const res = await verifyPayment({
        orderId,
        paymentMethod: 'Direct UPI App',
        utr: utrInput.trim()
      });

      if (res.success) {
        onPaymentSuccess?.(res.order || { ...order, orderId, utr: utrInput.trim() });
      } else {
        setVerifyError(res.message || 'Failed to verify transaction reference.');
      }
    } catch (err) {
      setVerifyError(err.message || 'Verification service error. Please retry.');
    } finally {
      setIsVerifying(false);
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

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('upi')}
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
            onClick={() => setActiveTab('razorpay')}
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
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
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
                  <span className="text-xs font-bold text-slate-800">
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

              {/* UTR / Reference Claim Box */}
              <form onSubmit={handleVerifyUtr} className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="utrInput" className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Already paid? Enter UPI Reference / UTR</span>
                  </label>
                  <span className="text-[10px] text-amber-700 font-medium">12-digit number</span>
                </div>

                <div className="flex gap-2">
                  <input
                    id="utrInput"
                    type="text"
                    value={utrInput}
                    onChange={(e) => setUtrInput(e.target.value)}
                    placeholder="e.g. 432109876543 or bank Ref ID"
                    className="flex-1 text-xs px-3.5 py-2.5 rounded-xl border border-amber-300 focus:bg-white bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none font-mono"
                  />
                  <button
                    type="submit"
                    disabled={isVerifying || !utrInput.trim()}
                    className="px-4 py-2.5 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs shadow-sm transition disabled:opacity-50 shrink-0 inline-flex items-center gap-1.5"
                  >
                    {isVerifying && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>{isVerifying ? 'Verifying...' : 'Confirm'}</span>
                  </button>
                </div>

                {verifyError && (
                  <p className="text-[11px] font-bold text-red-600">{verifyError}</p>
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
                  Razorpay Standard Checkout
                </h4>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                  Pay securely via UPI Apps, Debit/Credit Cards, Net Banking, or Kisan Credit Card through Razorpay.
                </p>
              </div>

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
                disabled={isVerifying}
                className="w-full max-w-sm mx-auto py-3 px-5 rounded-2xl bg-gradient-to-r from-agri-700 via-agri-600 to-emerald-600 hover:from-agri-800 hover:to-emerald-700 text-white font-bold text-sm shadow-glow transition flex items-center justify-center gap-2 active:scale-95"
              >
                {isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                <span>Pay ₹{totalAmount} with Razorpay</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {verifyError && (
                <p className="text-xs font-bold text-red-600 max-w-sm mx-auto">{verifyError}</p>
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
      </div>
    </div>
  );
}
