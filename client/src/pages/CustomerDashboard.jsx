import React from 'react'
import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import BookingCard from '../components/BookingCard';
import ReceiptModal from '../components/ReceiptModal';
import ProviderBadge from '../components/ProviderBadge';

export default function CustomerDashboard({ lang }) {
  const { user, refreshUser } = useAuth();
  const { socket } = useSocket();
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [providers, setProviders] = useState([]);
  const [selectedService, setSelectedService] = useState('');
  const [selectedProvider, setSelectedProvider] = useState('');
  const [area, setArea] = useState(user?.area || 'Gulshan-e-Iqbal');
  const [payingId, setPayingId] = useState(null);
  const [receiptData, setReceiptData] = useState(null);
  const [message, setMessage] = useState('');

  const loadData = async () => {
    const [srvRes, bkRes, prvRes] = await Promise.all([
      api.get('/bookings/services'),
      api.get('/bookings'),
      api.get('/providers/verified'),
    ]);
    setServices(srvRes.data.services || []);
    if (!selectedService && srvRes.data.services?.[0]) {
      setSelectedService(srvRes.data.services[0]._id);
    }
    setBookings(bkRes.data.bookings || []);
    setProviders(prvRes.data.providers || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const handleUpdate = (updated) => {
      setBookings((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
    };
    socket.on('booking:status_updated', handleUpdate);
    return () => socket.off('booking:status_updated', handleUpdate);
  }, [socket]);

  const createBooking = async (e) => {
    e.preventDefault();
    setMessage('');
    const { data } = await api.post('/bookings', {
      serviceId: selectedService,
      area,
      providerId: selectedProvider || undefined,
    });
    setBookings((prev) => [data.booking, ...prev]);
    setMessage(`Booking ${data.booking.trackingNumber} created!`);
  };

  const handlePayWallet = async (booking) => {
    setPayingId(booking._id);
    setMessage('');
    try {
      const idempotencyKey = `pay-${booking._id}-${booking.trackingNumber}`;
      const { data } = await api.post(
        '/wallet/pay',
        { bookingId: booking._id, idempotencyKey },
        { headers: { 'Idempotency-Key': idempotencyKey } }
      );
      setBookings((prev) =>
        prev.map((b) => (b._id === booking._id ? { ...b, isPaid: true } : b))
      );
      await refreshUser();
      setReceiptData({
        booking,
        transaction: data.receipt,
        idempotentReplay: data.idempotentReplay,
      });
    } catch (err) {
      setMessage(err.response?.data?.message || 'Payment failed');
    } finally {
      setPayingId(null);
    }
  };

  const handleViewReceipt = async (bookingId) => {
    const { data } = await api.get(`/wallet/receipt/${bookingId}`);
    setReceiptData({ booking: data.booking, transaction: data.transaction });
  };

  const handleUpdateStatus = async (bookingId, status) => {
    const { data } = await api.patch(`/bookings/${bookingId}/status`, { status });
    setBookings((prev) =>
      prev.map((b) => (b._id === bookingId ? data.booking : b))
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-indigo-900/70 to-slate-900 border border-indigo-500/30 p-5">
        <div>
          <h2 className="text-xl font-extrabold text-white">
            {lang === 'ur' ? 'کسٹمر ڈیش بورڈ' : 'Customer Dashboard'}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            Book services, pay safely via Sahulat Wallet, and track live updates.
          </p>
        </div>
        <div className="rounded-xl bg-slate-950/80 border border-amber-500/40 px-4 py-2.5 text-right">
          <span className="text-[11px] text-slate-400 block">Sahulat Wallet</span>
          <span className="text-lg font-extrabold text-amber-400">
            PKR {user?.walletBalance ?? 0}
          </span>
        </div>
      </div>

      {message && (
        <div className="rounded-xl bg-indigo-500/15 border border-indigo-400/40 p-3 text-xs text-indigo-200">
          {message}
        </div>
      )}

      {/* Book a Service Form */}
      <form
        onSubmit={createBooking}
        className="grid grid-cols-1 md:grid-cols-4 gap-4 rounded-2xl bg-slate-900 border border-slate-800 p-5"
      >
        <div>
          <label className="block text-xs text-slate-400 mb-1">Service</label>
          <select
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
          >
            {services.map((s) => (
              <option key={s._id} value={s._id}>
                {s.title} (PKR {s.price})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Verified Provider (Optional)</label>
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
          >
            <option value="">Any Available Provider</option>
            {providers.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name} — {p.area} (Verified)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Area</label>
          <input
            type="text"
            required
            value={area}
            onChange={(e) => setArea(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 transition"
          >
            Book Now
          </button>
        </div>
      </form>

      {/* Verified Providers Strip */}
      {providers.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-slate-300 mb-3">Verified Providers</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {providers.map((p) => (
              <div
                key={p._id}
                className="flex items-center justify-between rounded-xl bg-slate-900/70 border border-slate-800 p-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{p.name}</p>
                  <p className="text-xs text-slate-400">
                    {p.providerProfile?.specialty || 'Service'} • {p.area}
                  </p>
                </div>
                <ProviderBadge isVerified={true} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bookings List */}
      <div>
        <h3 className="text-base font-bold text-white mb-3">My Bookings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <BookingCard
              key={b._id}
              booking={b}
              role="Customer"
              onPayWallet={handlePayWallet}
              onViewReceipt={handleViewReceipt}
              onUpdateStatus={handleUpdateStatus}
              payingId={payingId}
            />
          ))}
        </div>
      </div>

      <ReceiptModal receiptData={receiptData} onClose={() => setReceiptData(null)} />
    </div>
  );
}