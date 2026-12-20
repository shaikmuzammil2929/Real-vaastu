import React, { useState, useEffect } from 'react';
import { X, Check, ShieldCheck, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { apiFetch } from '../../src/lib/api';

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

export function CheckoutModal({ isOpen, onClose, item, onPaymentSuccess, profile, userId = 'u1' }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setIsProcessing(false);
    setIsComplete(false);
    setErrorMsg('');
  }, [isOpen, item?.id]);

  if (!isOpen || !item) return null;

  const isCourse = Boolean(item.sessions);
  const itemType = item.itemType || (isCourse ? 'course' : 'book');
  const activeUserId = userId || 'u1';

  const handlePay = async () => {
    setErrorMsg('');
    setIsProcessing(true);

    try {
      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout SDK. Check your internet connection.');
      }

      const order = await apiFetch('/api/payments/create-order', {
        method: 'POST',
        body: {
          userId: activeUserId,
          itemType,
          itemId: item.id,
        },
      });

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency || 'INR',
        name: 'RealVaastu',
        description: item.title,
        order_id: order.orderId,
        prefill: {
          name: profile?.name && profile.name !== 'Guest Learner' ? profile.name : 'Learner',
          email: profile?.email && profile.email.includes('@') ? profile.email : 'learner@realvaastu.in',
          contact: (profile?.phone || '').replace(/[^\d+]/g, '') || '+919845012345',
        },
        theme: { color: '#047857' },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
        handler: async (response) => {
          try {
            await apiFetch('/api/payments/verify', {
              method: 'POST',
              body: {
                userId: activeUserId,
                itemType,
                itemId: item.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
            });
            setIsProcessing(false);
            setIsComplete(true);
            setTimeout(() => {
              setIsComplete(false);
              if (onPaymentSuccess) {
                onPaymentSuccess(item, { verified: true });
              }
              onClose();
            }, 1400);
          } catch (err) {
            setIsProcessing(false);
            setErrorMsg(err.message || 'Payment verification failed.');
          }
        },
      });

      rzp.on('payment.failed', (resp) => {
        setIsProcessing(false);
        setErrorMsg(resp?.error?.description || 'Payment failed. Please try again.');
      });

      rzp.open();
    } catch (err) {
      setIsProcessing(false);
      setErrorMsg(err.message || 'Unable to initiate Razorpay payment.');
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isComplete ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-[#047857] flex items-center justify-center mx-auto ring-8 ring-emerald-50">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            <h3 className="text-xl font-bold text-slate-900">Payment Successful!</h3>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              You are now enrolled in <strong>{item.title}</strong>. Access has been unlocked immediately.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#047857]">
                Razorpay Secure Checkout
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                Complete Your Order
              </h3>
            </div>

            {errorMsg && (
              <div role="alert" className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-slate-900 truncate">{item.title}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {item.type || 'Digital Publication'} • Instant Access
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-slate-400 line-through mr-1.5">
                  ₹{Math.round(Number(item.price) * 1.3).toLocaleString('en-IN')}
                </span>
                <span className="text-base font-black text-[#047857]">
                  ₹{Number(item.price).toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs text-emerald-900 space-y-1">
              <div className="font-bold">Supported via Razorpay:</div>
              <p className="text-[11px] text-emerald-800">
                UPI / QR, Credit &amp; Debit Cards, Net Banking, and Wallets.
              </p>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500 justify-center">
              <ShieldCheck className="w-4 h-4 text-[#047857]" />
              <span>256-bit SSL Encrypted • Powered by Razorpay</span>
            </div>

            <button
              type="button"
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full py-3.5 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl font-bold text-sm shadow-lg shadow-emerald-700/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Opening Razorpay...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Pay ₹{Number(item.price).toLocaleString('en-IN')}</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
