import React from 'react'
import { X, CheckCircle2, ShieldCheck } from 'lucide-react';

export default function ReceiptModal({ receiptData, onClose }) {
  if (!receiptData) return null;

  const { booking, transaction, idempotentReplay } = receiptData;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-indigo-500/30 p-6 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-6 h-6 text-amber-400" />
            <h3 className="text-lg font-bold">Sahulat Payment Receipt</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-400">Tracking ID:</span>
            <span className="font-mono font-semibold text-amber-300">
              {booking?.trackingNumber || 'N/A'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Receipt No:</span>
            <span className="font-mono">{transaction?.receiptNumber || booking?.paymentRef}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Service:</span>
            <span>{booking?.service?.title || 'Sahulat Service'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Amount Paid:</span>
            <span className="font-bold text-emerald-400">
              PKR {transaction?.amount || booking?.amount}
            </span>
          </div>
          {transaction?.idempotencyKey && (
            <div className="pt-2 border-t border-slate-800">
              <span className="block text-xs text-slate-400">Idempotency Key:</span>
              <span className="block truncate font-mono text-xs text-indigo-300 mt-0.5">
                {transaction.idempotencyKey}
              </span>
            </div>
          )}
          {idempotentReplay && (
            <div className="flex items-center gap-2 rounded-lg bg-indigo-500/15 border border-indigo-500/30 p-2.5 text-xs text-indigo-200">
              <ShieldCheck className="w-4 h-4 shrink-0 text-indigo-400" />
              Duplicate retry safely ignored — no double charge!
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition"
        >
          Done
        </button>
      </div>
    </div>
  );
}