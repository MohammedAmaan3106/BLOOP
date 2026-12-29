import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react'
import { useBloop } from '../hooks/useBloopStore'

export function ToastContainer() {
  const { toasts, dismissToast } = useBloop()

  if (toasts.length === 0) return null

  return (
    <div
      className="fixed z-50 right-4 left-4 sm:left-auto bottom-24 lg:bottom-6 sm:w-[360px] flex flex-col gap-2.5 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles = {
          success: {
            icon: <CheckCircle2 className="w-5 h-5 text-[#48C78E] shrink-0" />,
            border: 'border-[#BDEFD7]',
          },
          info: {
            icon: <Info className="w-5 h-5 text-[#4C8DFF] shrink-0" />,
            border: 'border-[#C9DCFF]',
          },
          warning: {
            icon: <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0" />,
            border: 'border-[#FDE6A6]',
          },
          error: {
            icon: <XCircle className="w-5 h-5 text-[#FF5D8F] shrink-0" />,
            border: 'border-[#FFD1E2]',
          },
        }[toast.variant]

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-slide-in-right bg-white rounded-2xl border ${styles.border} shadow-[0_14px_34px_-12px_rgba(36,34,56,0.22)] p-3.5 flex items-start gap-3`}
          >
            <div className="mt-0.5">{styles.icon}</div>
            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-sm text-[#242238]">{toast.title}</p>
              {toast.message && (
                <p className="text-xs text-[#65627C] mt-0.5 leading-relaxed">{toast.message}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="p-1 rounded-lg text-[#65627C] hover:bg-[#F3F1FA] hover:text-[#242238] transition-colors cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

