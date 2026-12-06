import React, { useState } from 'react';
import { X, Check, CreditCard, Smartphone, Building, Wallet, ShieldCheck, Lock } from 'lucide-react';

export function CheckoutModal({ isOpen, onClose, item, onPaymentSuccess }) {
  const [paymentMode, setPaymentMode] = useState('upi');
  const [upiId, setUpiId] = useState('rajesh@oksbi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  if (!isOpen || !item) return null;

  const handlePay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsComplete(true);
      setTimeout(() => {
        setIsComplete(false);
        onPaymentSuccess && onPaymentSuccess(item);
        onClose();
      }, 1400);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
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
            {/* Modal Header */}
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#047857]">
                Secure Checkout
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                Complete Your Order
              </h3>
            </div>

            {/* Order Summary Item */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-slate-900 truncate">{item.title}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {item.type || 'Digital Publication'} • Instant Access
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-xs font-bold text-slate-400 line-through mr-1.5">
                  ₹{(item.price * 1.3).toFixed(0)}
                </span>
                <span className="text-base font-black text-[#047857]">
                  ₹{item.price.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Payment Mode Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">Select Payment Method</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                  { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                  { id: 'netbanking', label: 'Net Banking', icon: Building },
                  { id: 'wallet', label: 'Wallets', icon: Wallet },
                ].map((mode) => {
                  const Icon = mode.icon;
                  const isSelected = paymentMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setPaymentMode(mode.id)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all text-xs font-semibold ${
                        isSelected
                          ? 'border-[#047857] bg-emerald-50/70 text-[#065F46] ring-1 ring-[#047857]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0 text-[#047857]" />
                      <span className="truncate">{mode.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Payment Input based on mode */}
            {paymentMode === 'upi' && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-700">Enter UPI ID</label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="username@upi"
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#047857]"
                />
              </div>
            )}

            {/* Security Guarantee Note */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>256-Bit Encrypted Payment • Instant Automatic Access Unlock</span>
            </div>

            {/* Pay Button */}
            <button
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full py-3 bg-[#047857] hover:bg-[#065F46] text-white rounded-xl text-xs font-bold tracking-tight shadow-md shadow-emerald-950/10 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Payment...</span>
                </>
              ) : (
                <span>Pay ₹{item.price.toLocaleString('en-IN')} & Unlock Access</span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
