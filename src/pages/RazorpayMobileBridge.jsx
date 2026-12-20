import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { apiFetch } from '../lib/api';

export function RazorpayMobileBridge() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get('userId') || 'u1';
  const itemType = searchParams.get('itemType') || 'course';
  const itemId = searchParams.get('itemId') || '';
  const redirectUri = searchParams.get('redirect') || 'realvaastu://payment';

  const [status, setStatus] = useState('Initializing Razorpay Checkout...');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function start() {
      try {
        if (!itemId) throw new Error('Missing itemId.');
        if (!window.Razorpay) throw new Error('Razorpay SDK not loaded.');

        const order = await apiFetch('/api/payments/create-order', {
          method: 'POST',
          body: { userId, itemType, itemId },
        });
        if (cancelled) return;

        setStatus(`Opening Razorpay for ${order.item?.title || 'Order'}...`);
        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency || 'INR',
          name: 'RealVaastu',
          description: order.item?.title || 'RealVaastu Order',
          order_id: order.orderId,
          theme: { color: '#047857' },
          modal: {
            ondismiss: () => {
              const sep = redirectUri.includes('?') ? '&' : '?';
              window.location.href = `${redirectUri}${sep}status=cancelled`;
            },
          },
          handler: async (response) => {
            try {
              await apiFetch('/api/payments/verify', {
                method: 'POST',
                body: {
                  userId,
                  itemType,
                  itemId,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                },
              });
              const sep = redirectUri.includes('?') ? '&' : '?';
              window.location.href = `${redirectUri}${sep}status=success&payment_id=${encodeURIComponent(response.razorpay_payment_id)}`;
            } catch (err) {
              setError(err.message || 'Verification failed.');
            }
          },
        });
        rzp.open();
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to start payment.');
      }
    }
    start();
    return () => {
      cancelled = true;
    };
  }, [userId, itemType, itemId, redirectUri]);

  return (
    <div className="min-h-dvh bg-[#FDF9EC] flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl border border-[#EAE2D3] p-6 max-w-sm w-full text-center space-y-4 shadow-lg">
        <ShieldCheck className="w-10 h-10 text-[#047857] mx-auto" />
        <h1 className="text-lg font-extrabold text-[#141916]">RealVaastu Secure Checkout</h1>
        {error ? (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2 justify-center">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 text-xs text-[#4B5563] font-semibold">
            <Loader2 className="w-4 h-4 animate-spin text-[#047857]" />
            <span>{status}</span>
          </div>
        )}
      </div>
    </div>
  );
}
