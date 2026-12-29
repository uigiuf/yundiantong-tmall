import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../store/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-md pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-white border border-slate-200/90 shadow-lg shadow-slate-900/10 text-sm text-slate-800 animate-[fadeIn_0.2s_ease-out]"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
          )}
          {toast.type === 'info' && <Info className="w-4.5 h-4.5 text-blue-600 shrink-0" />}
          {toast.type === 'warning' && (
            <AlertTriangle className="w-4.5 h-4.5 text-amber-500 shrink-0" />
          )}
          <span className="font-medium leading-snug">{toast.message}</span>
          <button
            onClick={() => dismissToast(toast.id)}
            className="ml-1 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            aria-label="关闭提示"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
