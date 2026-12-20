import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Trash2,
  Zap,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShoppingCart,
  CreditCard,
  Smartphone,
  Building2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { useLearner } from '../context/LearnerContext';
import { apiFetch } from '../lib/api';

function loadRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    cartItems,
    removeFromCart,
    clearCart,
    profile,
    userId,
    completePurchase,
    courses,
    books,
  } = useLearner();

  const routeItem = location.state?.item || null;
  const items = routeItem ? [routeItem] : cartItems;

  const [buyerName, setBuyerName] = useState(
    profile?.name && profile.name !== 'Guest Learner' ? profile.name : 'Learner'
  );
  const [buyerEmail, setBuyerEmail] = useState(
    profile?.email && profile.email.includes('@') ? profile.email : 'learner@realvaastu.in'
  );
  const [buyerPhone, setBuyerPhone] = useState(
    (profile?.phone || '').replace(/[^\d+]/g, '') || '+919845012345'
  );

  const [processing, setProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [completedItem, setCompletedItem] = useState(null);

  const activeItem = items[0] || null;
  const subtotal = items.reduce((sum, i) => sum + Number(i.price || 0), 0);
  const mrpTotal = Math.round(subtotal * 1.3);
  const savings = Math.max(0, mrpTotal - subtotal);

  const handlePayWithRazorpay = async () => {
    if (!activeItem) return;
    setErrorMsg('');
    setProcessing(true);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout SDK. Check your internet connection.');
      }

      const itemType =
        activeItem.itemType || (activeItem.sessions ? 'course' : 'book');

      const order = await apiFetch('/api/payments/create-order', {
        method: 'POST',
        body: {
          userId: userId || 'u1',
          itemType,
          itemId: activeItem.id,
        },
      });

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'RealVaastu',
        description: activeItem.title,
        order_id: order.orderId,
        prefill: {
          name: buyerName || 'Learner',
          email: buyerEmail && buyerEmail.includes('@') ? buyerEmail : 'learner@realvaastu.in',
          contact: (buyerPhone || '').replace(/[^\d+]/g, '') || '+919845012345',
        },
        theme: { color: '#115B2E' },
        modal: {
          ondismiss: () => setProcessing(false),
        },
        handler: async (response) => {
          try {
            await apiFetch('/api/payments/verify', {
              method: 'POST',
              body: {
                userId: userId || 'u1',
                itemType,
                itemId: activeItem.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });

            const fullItem =
              itemType === 'course'
                ? courses.find((c) => c.id === activeItem.id) || activeItem
                : books.find((b) => b.id === activeItem.id) || activeItem;

            await completePurchase(fullItem, { verified: true });
            removeFromCart(activeItem.id, itemType);
            setProcessing(false);
            setCompletedItem({ ...activeItem, itemType });
          } catch (err) {
            setProcessing(false);
            setErrorMsg(err.message || 'Payment verification failed.');
          }
        },
      });

      rzp.on('payment.failed', (resp) => {
        setProcessing(false);
        setErrorMsg(resp?.error?.description || 'Payment failed. Please try again.');
      });

      rzp.open();
    } catch (err) {
      setProcessing(false);
      setErrorMsg(err.message || 'Unable to initiate Razorpay payment.');
    }
  };

  return (
    <AppShell title="Checkout" backTo="/classes" hideBottomNav mobileHeaderTone="light">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 md:py-8 pb-28 md:pb-10 space-y-5">
        {completedItem ? (
          <div className="bg-white rounded-3xl border border-[#EAE2D3] p-8 text-center space-y-4 shadow-sm max-w-md mx-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#115B2E] flex items-center justify-center mx-auto ring-8 ring-emerald-50">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-[#141916]">Payment Successful!</h2>
            <p className="text-xs sm:text-sm text-[#4B5563]">
              <strong>{completedItem.title}</strong> has been unlocked in your account.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  navigate(
                    completedItem.itemType === 'course'
                      ? '/my-classes'
                      : `/reader/${completedItem.id}`
                  )
                }
                className="px-6 py-2.5 rounded-full bg-[#115B2E] text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                {completedItem.itemType === 'course' ? 'Go to My Classes' : 'Open Book Reader'}
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EAE2D3] p-8 text-center space-y-3 shadow-sm max-w-md mx-auto">
            <ShoppingCart className="w-12 h-12 text-[#9CA3AF] mx-auto" />
            <h2 className="text-lg font-extrabold text-[#141916]">Your Checkout Cart is Empty</h2>
            <p className="text-xs text-[#5B645E]">
              Browse classes or books and add items to your cart to proceed with checkout.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link
                to="/classes"
                className="px-5 py-2.5 rounded-full bg-[#115B2E] text-white text-xs font-bold"
              >
                Explore Classes
              </Link>
              <Link
                to="/books"
                className="px-5 py-2.5 rounded-full border border-[#115B2E] text-[#115B2E] text-xs font-bold"
              >
                Explore Books
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left Column: Items + Learner Details */}
            <div className="lg:col-span-7 space-y-4">
              {errorMsg && (
                <div role="alert" className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Order Summary */}
              <section className="bg-white rounded-2xl border border-[#EAE2D3] p-4 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between border-b border-[#F1EBE0] pb-2.5">
                  <h2 className="text-sm font-extrabold text-[#141916]">
                    Order Summary ({items.length})
                  </h2>
                  {!routeItem && items.length > 1 && (
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                    >
                      Clear Cart
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {items.map((item) => (
                    <div
                      key={`${item.itemType}-${item.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-[#FDF9EC] border border-[#EAE2D3]"
                    >
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="w-16 h-16 rounded-xl object-cover border border-[#EAE2D3] shrink-0"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#115B2E]">
                          {item.itemType === 'course' ? 'Live Class' : item.itemType === 'consultation' ? 'Consultation' : 'Digital Book'}
                        </span>
                        <h3 className="text-xs sm:text-sm font-extrabold text-[#141916] truncate">
                          {item.title}
                        </h3>
                        <p className="text-[11px] text-[#5B645E] truncate">{item.subtitle}</p>
                        <div className="text-sm font-extrabold text-[#115B2E] mt-0.5">
                          ₹{Number(item.price).toLocaleString('en-IN')}
                        </div>
                      </div>
                      {!routeItem && (
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id, item.itemType)}
                          aria-label="Remove item"
                          className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </section>

              {/* Learner Billing Details */}
              <section className="bg-white rounded-2xl border border-[#EAE2D3] p-4 space-y-3 shadow-2xs">
                <h2 className="text-sm font-extrabold text-[#141916] border-b border-[#F1EBE0] pb-2">
                  Learner Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block font-bold text-[#374151] mb-1">Full Name</label>
                    <input
                      type="text"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DEC9] focus:outline-none focus:border-[#115B2E]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#374151] mb-1">Phone Number</label>
                    <input
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DEC9] focus:outline-none focus:border-[#115B2E]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block font-bold text-[#374151] mb-1">Email Address</label>
                    <input
                      type="email"
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E5DEC9] focus:outline-none focus:border-[#115B2E]"
                    />
                  </div>
                </div>
              </section>
            </div>

            {/* Right Column: Payment Breakdown & Razorpay CTA */}
            <aside className="lg:col-span-5 space-y-4">
              <section className="bg-white rounded-2xl border border-[#EAE2D3] p-5 space-y-4 shadow-2xs">
                <h2 className="text-sm font-extrabold text-[#141916] border-b border-[#F1EBE0] pb-2.5">
                  Payment Details
                </h2>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-[#4B5563]">
                    <span>MRP Total</span>
                    <span>₹{mrpTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-[#115B2E] font-bold">
                    <span>Offer Discount</span>
                    <span>-₹{savings.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-base font-extrabold text-[#141916] pt-2 border-t border-[#F1EBE0]">
                    <span>Total Payable</span>
                    <span className="text-[#115B2E]">
                      ₹{Number(activeItem.price).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#EEF6F0] border border-[#D4E8DA] space-y-2">
                  <div className="text-[11px] font-extrabold text-[#115B2E]">
                    Accepted via Razorpay Secure Gateway
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-bold text-[#1F2937]">
                    <div className="bg-white rounded-lg py-1.5 px-2 flex items-center justify-center gap-1 border border-[#D4E8DA]">
                      <Smartphone className="w-3.5 h-3.5 text-[#115B2E]" />
                      <span>UPI / QR</span>
                    </div>
                    <div className="bg-white rounded-lg py-1.5 px-2 flex items-center justify-center gap-1 border border-[#D4E8DA]">
                      <CreditCard className="w-3.5 h-3.5 text-[#115B2E]" />
                      <span>Cards</span>
                    </div>
                    <div className="bg-white rounded-lg py-1.5 px-2 flex items-center justify-center gap-1 border border-[#D4E8DA]">
                      <Building2 className="w-3.5 h-3.5 text-[#115B2E]" />
                      <span>NetBanking</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePayWithRazorpay}
                  className="w-full py-3.5 rounded-full bg-[#115B2E] hover:bg-[#0D4A25] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-60"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Opening Razorpay...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4" />
                      <span>Pay ₹{Number(activeItem.price).toLocaleString('en-IN')}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#5B645E]">
                  <ShieldCheck className="w-4 h-4 text-[#115B2E]" />
                  <span>256-bit SSL Encrypted • Powered by Razorpay</span>
                </div>
              </section>
            </aside>
          </div>
        )}
      </div>
    </AppShell>
  );
}
