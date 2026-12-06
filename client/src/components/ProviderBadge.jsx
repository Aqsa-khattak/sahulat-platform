import React from 'react'
import { BadgeCheck, Clock } from 'lucide-react';

export default function ProviderBadge({ isVerified }) {
  if (isVerified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
        <BadgeCheck className="w-3.5 h-3.5" />
        Verified
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-300 border border-amber-500/30">
      <Clock className="w-3.5 h-3.5" />
      Unverified
    </span>
  );
}