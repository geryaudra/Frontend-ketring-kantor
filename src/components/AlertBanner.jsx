import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

export default function AlertBanner({ type = 'info', title, message, onClose }) {
  if (!message && !title) return null;

  const styles = {
    error: {
      wrapper: 'border-red-300 bg-red-50 text-red-900',
      icon: <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />,
    },
    success: {
      wrapper: 'border-keraton-300 bg-keraton-50 text-keraton-900',
      icon: <CheckCircle2 className="h-5 w-5 shrink-0 text-keraton-600" />,
    },
    warning: {
      wrapper: 'border-amber-300 bg-amber-50 text-amber-950',
      icon: <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />,
    },
    info: {
      wrapper: 'border-keraton-200 bg-sogan-100 text-keraton-900',
      icon: <Info className="h-5 w-5 shrink-0 text-keraton-700" />,
    },
  };

  const current = styles[type] || styles.info;

  return (
    <div
      className={`flex items-start justify-between gap-3 rounded-xl border p-4 shadow-sm ${current.wrapper}`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{current.icon}</div>
        <div className="text-sm">
          {title && <p className="font-bold">{title}</p>}
          {message && <p className={title ? 'mt-0.5 opacity-90' : 'font-medium'}>{message}</p>}
        </div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
          aria-label="Tutup pemberitahuan"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
