import React from 'react'
import { useState } from 'react';
import { Bell, LogOut, Languages, Sun, Moon, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

export default function Navbar({ lang, setLang, darkMode, setDarkMode }) {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useSocket();
  const [openNotif, setOpenNotif] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-500/25 bg-slate-950/90 backdrop-blur-md text-slate-100">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-amber-500 text-slate-950 font-black">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              Sahulat
            </span>
            <span className="ml-2 rounded-md bg-indigo-500/20 px-2 py-0.5 text-[11px] font-semibold text-indigo-300">
              {lang === 'ur' ? 'سہولت ایپ' : 'Super App'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setLang((prev) => (prev === 'en' ? 'ur' : 'en'))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium hover:border-amber-400/50"
            title="Switch Language"
          >
            <Languages className="w-3.5 h-3.5 text-amber-400" />
            {lang === 'en' ? 'UR' : 'EN'}
          </button>

          <button
            onClick={() => setDarkMode((prev) => !prev)}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-amber-300 hover:border-amber-400/50"
            title="Toggle Theme"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user && (
            <>
              <div className="hidden sm:block text-right mr-1">
                <p className="text-xs font-bold text-white">{user.name}</p>
                <p className="text-[11px] text-amber-300">
                  {user.role}
                  {user.role === 'Customer' ? ` • PKR ${user.walletBalance}` : ''}
                </p>
              </div>

              <div className="relative">
                <button
                  onClick={() => setOpenNotif((prev) => !prev)}
                  className="relative rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-200 hover:border-indigo-400"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-500 px-1 text-[10px] font-black text-slate-950">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {openNotif && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-slate-900 border border-indigo-500/30 p-3 shadow-2xl z-50">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <span className="text-xs font-bold text-white">
                        Notifications ({unreadCount} unread)
                      </span>
                      <button
                        onClick={() => setOpenNotif(false)}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        Close
                      </button>
                    </div>
                    <div className="mt-2 max-h-64 overflow-y-auto space-y-2">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-slate-400 py-4 text-center">
                          No notifications yet
                        </p>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n._id}
                            onClick={() => !n.isRead && markAsRead(n._id)}
                            className={`cursor-pointer rounded-xl p-2.5 text-xs border ${
                              n.isRead
                                ? 'bg-slate-950/50 border-slate-800 text-slate-400'
                                : 'bg-indigo-950/50 border-indigo-500/40 text-white'
                            }`}
                          >
                            <p className="font-semibold text-amber-300">{n.title}</p>
                            <p className="mt-0.5">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-xl bg-rose-500/15 border border-rose-500/30 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/25"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}