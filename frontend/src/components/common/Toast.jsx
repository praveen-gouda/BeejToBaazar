import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Toast() {
  const { toast } = useAuth();
  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isWarning = toast.type === 'warning';
  const isInfo = toast.type === 'info';

  return (
    <div className="fixed bottom-20 right-4 md:bottom-8 md:right-8 z-50 animate-bounce-short">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium transition-all ${
        isSuccess ? 'bg-emerald-950/95 text-emerald-100 border-emerald-500/50 shadow-emerald-900/40' :
        isWarning ? 'bg-amber-950/95 text-amber-100 border-amber-500/50 shadow-amber-900/40' :
        'bg-slate-900/95 text-slate-100 border-slate-700 shadow-slate-900/50'
      } backdrop-blur-md`}>
        {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
        {isWarning && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />}
        {isInfo && <Info className="w-5 h-5 text-sky-400 shrink-0" />}
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
