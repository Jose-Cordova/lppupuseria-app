import { useCallback, useMemo, useRef, useState } from "react";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from "react-icons/fi";
import { ToastContext } from "./useToast";

const DURACION_MS = 4500;

const ESTILOS = {
  exito: { icono: FiCheckCircle, clase: "text-exito" },
  error: { icono: FiAlertCircle, clase: "text-peligro" },
  info: { icono: FiInfo, clase: "text-info" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const siguienteId = useRef(1);

  const cerrar = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const agregar = useCallback(
    (tipo, titulo, texto = "") => {
      const id = siguienteId.current++;
      setToasts((prev) => [...prev.slice(-3), { id, tipo, titulo, texto }]);
      window.setTimeout(() => cerrar(id), DURACION_MS);
    },
    [cerrar],
  );

  const valor = useMemo(
    () => ({
      exito: (titulo, texto) => agregar("exito", titulo, texto),
      error: (titulo, texto) => agregar("error", titulo, texto),
      info: (titulo, texto) => agregar("info", titulo, texto),
    }),
    [agregar],
  );

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6"
        aria-live="polite"
        role="status"
      >
        {toasts.map((t) => {
          const { icono: Icono, clase } = ESTILOS[t.tipo] || ESTILOS.info;
          return (
            <div
              key={t.id}
              className="animate-aparecer pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-borde bg-papel p-3.5 shadow-dialogo"
            >
              <Icono className={`${clase} mt-0.5 shrink-0`} size={20} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-tinta">{t.titulo}</p>
                {t.texto && (
                  <p className="mt-0.5 text-xs leading-relaxed text-tinta/65">{t.texto}</p>
                )}
              </div>
              <button
                type="button"
                className="text-tinta/40 transition hover:text-tinta"
                onClick={() => cerrar(t.id)}
                aria-label="Cerrar aviso"
              >
                <FiX size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
