import React, { useState } from 'react';
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Truck, CreditCard, Smartphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { placeOrder } from '../../api/client';
import UpiPaymentModal from './UpiPaymentModal';

export default function CartDrawer({ isOpen, onClose }) {
  const { cart, removeFromCart, updateQuantity, clearCart, cartTotal, user, showToast } = useAuth();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState(user?.location || 'Village Post, District Mandi Center');
  const [paymentMethod, setPaymentMethod] = useState('Razorpay & UPI Apps (GPay, PhonePe, Paytm, QR)');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [paymentSession, setPaymentSession] = useState(null);
  const [pendingOrder, setPendingOrder] = useState(null);

  if (!isOpen) return null;

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setIsSubmitting(true);
    try {
      const response = await placeOrder({
        items: cart,
        deliveryAddress,
        farmerName: user?.name || 'Farmer',
        farmerPhone: user?.mobile || '+91 98234 56789',
        paymentMethod
      });

      if (response.success) {
        if (response.paymentSession) {
          // Open UPI & Razorpay modal
          setPaymentSession(response.paymentSession);
          setPendingOrder(response.order);
        } else {
          // COD or instant confirmation
          setOrderSuccess(response.order);
          clearCart();
          showToast('Order confirmed! Kisan Delivery dispatching.', 'success');
        }
      }
    } catch (error) {
      showToast('Order failed. Please try again.', 'warning');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSuccess = (confirmedOrder) => {
    setOrderSuccess(confirmedOrder);
    setPaymentSession(null);
    setPendingOrder(null);
    clearCart();
    if (confirmedOrder?.status === 'UNDER_VERIFICATION') {
      showToast('UTR registered! Order under bank verification.', 'info');
    } else {
      showToast('Payment received! Fertilizer order confirmed.', 'success');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-agri-50">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-agri-600 text-white">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 font-display">Kisan Agri-Cart</h3>
                <p className="text-xs text-slate-500">{cart.length} unique products</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {orderSuccess ? (
              <div className="p-6 text-center space-y-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${
                  orderSuccess.status === 'UNDER_VERIFICATION'
                    ? 'bg-amber-100 text-amber-600 border-2 border-amber-300'
                    : 'bg-emerald-100 text-emerald-600 shadow-glow'
                }`}>
                  <ShieldCheck className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-bold text-slate-900 font-display">
                  {orderSuccess.status === 'UNDER_VERIFICATION' ? 'Order Under Bank Verification' : 'Order Successfully Placed!'}
                </h4>
                <p className="text-sm text-slate-600">
                  Order ID: <span className="font-mono font-semibold text-agri-700">{orderSuccess.orderId}</span>
                </p>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Recipient:</span>
                    <span className="font-semibold text-slate-800">{orderSuccess.farmerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Mobile:</span>
                    <span className="font-semibold text-slate-800">{orderSuccess.farmerPhone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Payable:</span>
                    <span className="font-bold text-emerald-700">₹{orderSuccess.totalAmount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment Status:</span>
                    <span className={`font-semibold ${
                      orderSuccess.status === 'UNDER_VERIFICATION' ? 'text-amber-700' : 'text-emerald-700'
                    }`}>
                      {orderSuccess.status === 'UNDER_VERIFICATION' ? 'Under Bank Verification (UTR)' : orderSuccess.paymentMethod || 'Confirmed'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Delivery Status:</span>
                    <span className="font-semibold text-agri-600">
                      {orderSuccess.status === 'UNDER_VERIFICATION' ? 'Dispatches upon bank clearance' : 'Within 24-48 Hours'}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setOrderSuccess(null);
                    setIsCheckingOut(false);
                    onClose();
                  }}
                  className="w-full py-3 bg-agri-600 text-white rounded-xl font-semibold text-sm hover:bg-agri-700 transition shadow-glow"
                >
                  Continue Shopping
                </button>
              </div>
            ) : cart.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
                <p className="font-medium text-slate-600">Your Kisan Cart is empty</p>
                <p className="text-xs text-slate-400 max-w-xs mx-auto">
                  Browse our certified bio-fungicides, micronutrients, and crop medicines to add items.
                </p>
              </div>
            ) : isCheckingOut ? (
              <form onSubmit={handleCheckout} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700">Delivery Address / Village</label>
                  <textarea
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    rows={3}
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-agri-500 focus:outline-none"
                    placeholder="Enter village, post office, taluk, pin code"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-700">Payment Method</label>
                  <div className="space-y-2">
                    {[
                      { 
                        id: 'upi', 
                        label: 'Razorpay & UPI Apps (GPay, PhonePe, Paytm, QR)', 
                        icon: Smartphone, 
                        note: 'Fast, secure UPI checkout via GPay, PhonePe, Paytm, BHIM, QR or Razorpay',
                        recommended: true
                      },
                      { 
                        id: 'cod', 
                        label: 'Cash on Delivery (Kisan COD)', 
                        icon: Truck, 
                        note: 'Pay cash when fertilizers arrive at your farm' 
                      }
                    ].map(pm => (
                      <label
                        key={pm.id}
                        className={`flex items-start gap-3 p-3 rounded-2xl border cursor-pointer transition relative ${
                          (pm.id === 'upi' && (paymentMethod.includes('UPI') || paymentMethod.includes('Razorpay'))) ||
                          (pm.id === 'cod' && paymentMethod.includes('Cash'))
                            ? 'border-agri-600 bg-agri-50/70 ring-1 ring-agri-600/30'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          checked={
                            (pm.id === 'upi' && (paymentMethod.includes('UPI') || paymentMethod.includes('Razorpay'))) ||
                            (pm.id === 'cod' && paymentMethod.includes('Cash'))
                          }
                          onChange={() => setPaymentMethod(pm.label)}
                          className="mt-1 text-agri-600 focus:ring-agri-500"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-slate-900">{pm.label}</p>
                            {pm.recommended && (
                              <span className="text-[10px] font-extrabold px-2 py-0.2 rounded-full bg-emerald-500 text-white uppercase tracking-wider">
                                Instant
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">{pm.note}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-500">
                    <span>Items Total:</span>
                    <span className="font-semibold text-slate-800">₹{cartTotal}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Farm Gate Delivery:</span>
                    <span className="font-semibold text-emerald-600">FREE (Kisan Promo)</span>
                  </div>
                  <div className="border-t border-slate-200 pt-1.5 flex justify-between font-bold text-slate-900 text-sm">
                    <span>Total Amount:</span>
                    <span className="text-agri-700">₹{cartTotal}</span>
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsCheckingOut(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
                  >
                    Back to Cart
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 py-2.5 rounded-xl bg-agri-600 hover:bg-agri-700 text-white text-xs font-bold transition shadow-glow disabled:opacity-50"
                  >
                    {isSubmitting ? 'Placing Order...' : 'Confirm Order'}
                  </button>
                </div>
              </form>
            ) : (
              cart.map(item => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200/80 hover:border-slate-300 transition"
                >
                  <img
                    src={item.image}
                    alt={`${item.name} (${item.packSize || item.category}) in Kisan cart`}
                    className="w-16 h-16 rounded-lg object-contain bg-white border border-slate-200 shrink-0 p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-900 truncate">
                      {item.name}
                    </h5>
                    <p className="text-[11px] text-slate-500 truncate">
                      {item.activeIngredient || item.packSize}
                    </p>
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-200/60">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden shadow-xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold text-xs transition"
                            aria-label={`Decrease quantity of ${item.name}`}
                          >
                            -
                          </button>
                          <span className="w-6 text-center text-xs font-bold text-slate-800">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 1)}
                            className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-bold text-xs transition"
                            aria-label={`Increase quantity of ${item.name}`}
                          >
                            +
                          </button>
                        </div>
                        <span className="text-xs font-bold text-agri-700">
                          ₹{Number(item.price || 0) * Number(item.quantity || 1)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-slate-400 hover:text-red-500 transition p-1.5 rounded-lg hover:bg-red-50"
                        title="Remove item"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer actions */}
          {!orderSuccess && cart.length > 0 && !isCheckingOut && (
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-xs text-slate-500">Total Order Value:</span>
                  <p className="text-lg font-bold text-slate-900">₹{cartTotal}</p>
                </div>
                <button
                  onClick={() => setIsCheckingOut(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-sm transition shadow-glow"
                >
                  Proceed to Checkout
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* UPI & Razorpay Payment Modal */}
      {paymentSession && (
        <UpiPaymentModal
          isOpen={Boolean(paymentSession)}
          onClose={() => setPaymentSession(null)}
          session={paymentSession}
          order={pendingOrder}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
}
