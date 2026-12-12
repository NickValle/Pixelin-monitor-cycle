import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ToastContext } from "../lib/toast";

interface ToastAtual {
  id: number;
  mensagem: string;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastAtual | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mostrar = useCallback((mensagem: string) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ id: Date.now(), mensagem });
    timer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const valor = useMemo(() => ({ mostrar }), [mostrar]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      {toast && (
        <div className="toast-wrap" aria-live="polite" aria-atomic="true">
          <div className="toast" role="status" key={toast.id}>
            {toast.mensagem}
          </div>
        </div>
      )}
    </ToastContext.Provider>
  );
}
