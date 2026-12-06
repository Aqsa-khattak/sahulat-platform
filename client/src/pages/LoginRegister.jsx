import React from 'react'
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function LoginRegister({ lang }) {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Customer',
    area: 'Karachi',
    inviteCode: '',
    specialty: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isRegister) {
        await register(form);
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (email) => {
    setError('');
    setSubmitting(true);
    try {
      await login(email, 'Sahulat@123');
    } catch (err) {
      setError(err.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl bg-slate-900/90 border border-indigo-500/30 p-6 shadow-2xl text-slate-100">
        <h1 className="text-2xl font-extrabold text-white">
          {isRegister
            ? lang === 'ur'
              ? 'نیا اکاؤنٹ بنائیں'
              : 'Create Sahulat Account'
            : lang === 'ur'
            ? 'سہولت میں لاگ ان کریں'
            : 'Sign In to Sahulat'}
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          {lang === 'ur'
            ? 'گھریلو خدمات، صحت، بلز اور ٹیوشن ایک جگہ'
            : 'Home services, health appointments, bills & tutoring'}
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-500/15 border border-rose-500/40 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          {isRegister && (
            <div>
              <label className="block text-xs text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm outline-none focus:border-amber-400"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-slate-300 mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm outline-none focus:border-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm outline-none focus:border-amber-400"
            />
          </div>

          {isRegister && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-amber-400"
                  >
                    <option value="Customer">Customer</option>
                    <option value="Provider">Provider</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Area</label>
                  <input
                    type="text"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3 py-2 text-sm outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {form.role === 'Provider' && (
                <div>
                  <label className="block text-xs text-slate-300 mb-1">Specialty</label>
                  <input
                    type="text"
                    placeholder="e.g. AC Repair, Tutoring"
                    value={form.specialty}
                    onChange={(e) => setForm({ ...form, specialty: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm outline-none focus:border-amber-400"
                  />
                </div>
              )}

              {form.role === 'Admin' && (
                <div>
                  <label className="block text-xs text-amber-300 mb-1">
                    Admin Invite Code
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="SAHULAT-ADMIN-2026"
                    value={form.inviteCode}
                    onChange={(e) => setForm({ ...form, inviteCode: e.target.value })}
                    className="w-full rounded-xl bg-slate-950 border border-amber-500/40 px-3.5 py-2 text-sm outline-none focus:border-amber-400"
                  />
                </div>
              )}
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50 transition"
          >
            {submitting
              ? 'Please wait...'
              : isRegister
              ? 'Register'
              : 'Login'}
          </button>
        </form>

        <button
          onClick={() => setIsRegister((prev) => !prev)}
          className="mt-4 w-full text-center text-xs text-indigo-300 hover:underline"
        >
          {isRegister
            ? 'Already have an account? Login'
            : "Don't have an account? Sign up"}
        </button>

        {/* Seeded Demo Quick Buttons */}
        <div className="mt-6 pt-4 border-t border-slate-800">
          <p className="text-[11px] text-slate-400 mb-2">Seeded Demo Logins:</p>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              type="button"
              onClick={() => quickDemoLogin('customer@sahulat.pk')}
              className="rounded-lg bg-slate-800 py-1.5 font-semibold hover:bg-slate-700"
            >
              Customer
            </button>
            <button
              type="button"
              onClick={() => quickDemoLogin('provider@sahulat.pk')}
              className="rounded-lg bg-slate-800 py-1.5 font-semibold hover:bg-slate-700"
            >
              Provider
            </button>
            <button
              type="button"
              onClick={() => quickDemoLogin('admin@sahulat.pk')}
              className="rounded-lg bg-slate-800 py-1.5 font-semibold hover:bg-slate-700"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}