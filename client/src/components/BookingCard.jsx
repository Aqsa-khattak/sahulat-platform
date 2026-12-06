import React from 'react'
import { Clock, MapPin, Wallet, FileText } from 'lucide-react';
import ProviderBadge from './ProviderBadge';

const NEXT_STATUSES = ['Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

export default function BookingCard({
  booking,
  role,
  onPayWallet,
  onViewReceipt,
  onUpdateStatus,
  payingId,
}) {
  return (
    <div className="rounded-2xl bg-slate-900/90 border border-indigo-500/20 p-5 text-slate-100 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber-400">
            {booking.trackingNumber}
          </span>
          <h4 className="text-base font-bold mt-0.5">
            {booking.service?.title || 'Service Booking'}
          </h4>
        </div>
        <span className="rounded-full bg-indigo-600/25 border border-indigo-400/30 px-3 py-1 text-xs font-semibold text-indigo-200">
          {booking.status}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-300">
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3.5 h-3.5 text-amber-400" />
          {booking.area}
        </span>
        <span className="font-semibold text-emerald-400">PKR {booking.amount}</span>
        <span className="inline-flex items-center gap-1">
          Payment:{' '}
          <strong className={booking.isPaid ? 'text-emerald-400' : 'text-amber-300'}>
            {booking.isPaid ? 'Paid' : 'Unpaid'}
          </strong>
        </span>
      </div>

      {booking.provider && (
        <div className="mt-2.5 flex items-center gap-2 text-xs text-slate-300">
          <span>Provider: {booking.provider.name}</span>
          <ProviderBadge isVerified={booking.provider.providerProfile?.isVerified} />
        </div>
      )}

      {/* Immutable Status History */}
      <div className="mt-4 rounded-xl bg-slate-950/70 border border-slate-800 p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5 text-indigo-400" />
          Status History (Locked)
        </p>
        <ul className="space-y-1.5 text-xs">
          {(booking.statusHistory || []).map((item, idx) => (
            <li key={idx} className="flex items-center justify-between text-slate-300">
              <span>
                <strong className="text-indigo-300">{item.status}</strong>
                {item.note ? ` — ${item.note}` : ''}
              </span>
              <span className="text-[11px] text-slate-500">
                {new Date(item.timestamp).toLocaleTimeString()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {role === 'Customer' && !booking.isPaid && booking.status !== 'Cancelled' && (
          <button
            onClick={() => onPayWallet(booking)}
            disabled={payingId === booking._id}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition"
          >
            <Wallet className="w-3.5 h-3.5" />
            {payingId === booking._id ? 'Paying...' : `Pay PKR ${booking.amount}`}
          </button>
        )}

        {booking.isPaid && (
          <button
            onClick={() => onViewReceipt(booking._id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition"
          >
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            Receipt
          </button>
        )}

        {role === 'Customer' &&
          !['Completed', 'Cancelled'].includes(booking.status) && (
            <button
              onClick={() => onUpdateStatus(booking._id, 'Cancelled')}
              className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition"
            >
              Cancel
            </button>
          )}

        {role === 'Provider' &&
          !['Completed', 'Cancelled'].includes(booking.status) && (
            <select
              value={booking.status}
              onChange={(e) => onUpdateStatus(booking._id, e.target.value)}
              className="rounded-xl bg-indigo-950 border border-indigo-500/40 px-3 py-2 text-xs font-semibold text-indigo-100 outline-none"
            >
              <option value={booking.status}>{booking.status} (Current)</option>
              {NEXT_STATUSES.filter((s) => s !== booking.status).map((st) => (
                <option key={st} value={st}>
                  Set: {st}
                </option>
              ))}
            </select>
          )}
      </div>
    </div>
  );
}