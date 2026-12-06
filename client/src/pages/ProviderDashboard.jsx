import React from 'react'
import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import BookingCard from '../components/BookingCard';
import ProviderBadge from '../components/ProviderBadge';

export default function ProviderDashboard({ lang }) {
  const { user, refreshUser } = useAuth();
  const { socket } = useSocket();
  const [bookings, setBookings] = useState([]);
  const [files, setFiles] = useState([]);
  const [specialty, setSpecialty] = useState(user?.providerProfile?.specialty || '');
  const [statusMsg, setStatusMsg] = useState('');

  const loadBookings = async () => {
    const { data } = await api.get('/bookings');
    setBookings(data.bookings || []);
  };

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onNewJob = (job) => {
      setBookings((prev) => [job, ...prev]);
      setStatusMsg(`New job alert: ${job.trackingNumber}`);
    };
    const onUpdated = (updated) => {
      setBookings((prev) =>
        prev.map((b) => (b._id === updated._id ? updated : b))
      );
    };
    socket.on('booking:new_job', onNewJob);
    socket.on('booking:status_updated', onUpdated);
    return () => {
      socket.off('booking:new_job', onNewJob);
      socket.off('booking:status_updated', onUpdated);
    };
  }, [socket]);

  const handleUploadDocs = async (e) => {
    e.preventDefault();
    if (!files.length) return;
    const fd = new FormData();
    fd.append('specialty', specialty);
    for (const f of files) {
      fd.append('documents', f);
    }
    const { data } = await api.post('/providers/apply', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setStatusMsg(data.message);
    await refreshUser();
  };

  const handleUpdateStatus = async (bookingId, status) => {
    const { data } = await api.patch(`/bookings/${bookingId}/status`, { status });
    setBookings((prev) =>
      prev.map((b) => (b._id === bookingId ? data.booking : b))
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-slate-900 border border-indigo-500/30 p-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-extrabold text-white">
              {lang === 'ur' ? 'پرووائڈر ڈیش بورڈ' : 'Provider Dashboard'}
            </h2>
            <ProviderBadge isVerified={user?.providerProfile?.isVerified} />
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Verification Status: <strong>{user?.providerProfile?.status || 'unapplied'}</strong>
          </p>
        </div>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-3 text-xs text-amber-200">
          {statusMsg}
        </div>
      )}

      {/* Document Upload Card */}
      <form
        onSubmit={handleUploadDocs}
        className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4"
      >
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Upload className="w-4 h-4 text-amber-400" />
          Upload Verification Documents (CNIC / Certificate / PDF / Image)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Your Specialty"
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
            className="rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm"
          />
          <input
            type="file"
            multiple
            accept=".png,.jpg,.jpeg,.pdf"
            onChange={(e) => setFiles(Array.from(e.target.files || []))}
            className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1 file:text-xs file:text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-amber-500 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
          >
            Submit Documents
          </button>
        </div>
      </form>

      {/* Assigned & Available Jobs */}
      <div>
        <h3 className="text-base font-bold text-white mb-3">Jobs & Bookings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((b) => (
            <BookingCard
              key={b._id}
              booking={b}
              role="Provider"
              onUpdateStatus={handleUpdateStatus}
            />
          ))}
        </div>
      </div>
    </div>
  );
}