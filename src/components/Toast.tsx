import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { ToastNotice } from '../types/clinic';

interface ToastStackProps {
  toasts: ToastNotice[];
  onDismiss: (id: number) => void;
}

export const ToastStack: React.FC<ToastStackProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-2.5"
      aria-live="polite"
      aria-label="Notifications"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? 'border-[#B9DFDF] bg-white text-[#0F2736] shadow-lg shadow-[#0F2736]/10'
            : toast.type === 'error'
              ? 'border-[#F2C6C6] bg-white text-[#0F2736] shadow-lg shadow-[#0F2736]/10'
              : 'border-[#C5D8E2] bg-white text-[#0F2736] shadow-lg shadow-[#0F2736]/10';

        return (
          <div
            key={toast.id}
            role="status"
            className={`animate-toast-enter flex items-start gap-3 rounded-xl border p-3.5 ${styles}`}
          >
            <div className="mt-0.5 shrink-0">
              {toast.type === 'success' && (
                <CheckCircle2 className="h-5 w-5 text-[#0D7F87]" aria-hidden="true" />
              )}
              {toast.type === 'error' && (
                <AlertCircle className="h-5 w-5 text-[#C24141]" aria-hidden="true" />
              )}
              {toast.type === 'info' && (
                <Info className="h-5 w-5 text-[#156C9E]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug text-[#0F2736]">
                {toast.title}
              </p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed text-[#4A6475]">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="shrink-0 rounded-md p-1 text-[#6C8596] transition-colors hover:bg-[#EEF6FB] hover:text-[#0F2736]"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
