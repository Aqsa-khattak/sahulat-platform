import React from 'react'
import { useEffect, useState } from 'react';
import api from '../api/axios';
import ProviderBadge from '../components/ProviderBadge';

export default function AdminDashboard({ lang }) {
  const [overview, setOverview] = useState({
    stats: {
      totalBookings: 0,
      simulatedRevenue: 0,
      byStatus: {},
      byCategory: {},
      byArea: {},
    },
    bookings: [],
  });
  const [providers, setProviders] = useState([]);
  const [filters, setFilters] = useState({
    status: 'All',
    category: 'All',
    area: 'All',
    q: '',
  });

  const loadAdminData = async () => {
    const params = new URLSearchParams(filters).toString();
    const [ovRes, prRes] = await Promise.all([
      api.get(`/admin/overview?${params}`),
      api.get('/providers/pending'),
    ]);
    setOverview(ovRes.data);
    setProviders(prRes.data.providers || []);
  };

  useEffect(() => {
    loadAdminData();
  }, [filters]);

  const handleVerifyDecision = async (providerId, decision) => {
    await api.patch(`/providers/${providerId}/verify`, { decision });
    await loadAdminData();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-8 text-slate-100">
      <div className="rounded-2xl bg-slate-900 border border-indigo-500/30 p-5">
        <h2 className="text-xl font-extrabold text-white">
          {lang === 'ur' ? 'ایڈمن ڈیش بورڈ' : 'Admin Marketplace Dashboard'}
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800">
            <span className="text-xs text-slate-400">Total Bookings</span>
            <p className="text-2xl font-black text-indigo-300 mt-1">
              {overview.stats.totalBookings}
            </p>
          </div>
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800">
            <span className="text-xs text-slate-400">Simulated Revenue</span>
            <p className="text-2xl font-black text-amber-400 mt-1">
              PKR {overview.stats.simulatedRevenue}
            </p>
          </div>
          <div className="rounded-xl bg-slate-950 p-4 border border-slate-800">
            <span className="text-xs text-slate-400">Categories</span>
            <p className="text-xs text-slate-300 mt-2">
              {Object.entries(overview.stats.byCategory || {})
                .map(([k, v]) => `${k}: ${v}`)
                .join(' • ') || 'None'}
            </p>
          </div>
        </div>
      </div>

      {/* Provider Verification Queue */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5">
        <h3 className="text-base font-bold text-white mb-3">Provider Verification</h3>
        <div className="space-y-3">
          {providers.map((p) => (
            <div
              key={p._id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-950 border border-slate-800 p-3.5"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm">{p.name}</span>
                  <ProviderBadge isVerified={p.providerProfile?.isVerified} />
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Area: {p.area} • Status: {p.providerProfile?.status} • Docs:{' '}
                  {p.providerProfile?.documents?.length || 0}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleVerifyDecision(p._id, 'verified')}
                  className="rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Verify
                </button>
                <button
                  onClick={() => handleVerifyDecision(p._id, 'rejected')}
                  className="rounded-lg bg-rose-500/20 border border-rose-500/40 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/30"
                >
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl bg-slate-900 border border-slate-800 p-5 space-y-4">
        <h3 className="text-base font-bold text-white">Bookings & Filters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Search tracking ID / customer..."
            value={filters.q}
            onChange={(e) => setFilters({ ...filters, q: e.target.value })}
            className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs"
          />
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs"
          >
            <option value="All">All Statuses</option>
            <option value="Requested">Requested</option>
            <option value="Accepted">Accepted</option>
            <option value="On the way">On the way</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs"
          >
            <option value="All">All Categories</option>
            <option value="Home Services">Home Services</option>
            <option value="Health Appointments">Health Appointments</option>
            <option value="Bills">Bills</option>
            <option value="Tutoring">Tutoring</option>
          </select>
          <input
            type="text"
            placeholder="Area (e.g. Clifton)"
            value={filters.area === 'All' ? '' : filters.area}
            onChange={(e) =>
              setFilters({ ...filters, area: e.target.value || 'All' })
            }
            className="rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-xs"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 pr-3">Tracking</th>
                <th className="py-2 pr-3">Service</th>
                <th className="py-2 pr-3">Customer</th>
                <th className="py-2 pr-3">Area</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {overview.bookings.map((b) => (
                <tr key={b._id}>
                  <td className="py-2.5 pr-3 font-mono text-amber-300">
                    {b.trackingNumber}
                  </td>
                  <td className="py-2.5 pr-3">{b.service?.title}</td>
                  <td className="py-2.5 pr-3">{b.customer?.name}</td>
                  <td className="py-2.5 pr-3">{b.area}</td>
                  <td className="py-2.5 pr-3">{b.status}</td>
                  <td className="py-2.5 font-semibold text-emerald-400">
                    PKR {b.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}