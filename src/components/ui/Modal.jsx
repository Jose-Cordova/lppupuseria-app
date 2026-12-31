import { useEffect, useId, useRef } from "react";
import { FiX } from "react-icons/fi";

const ANCHOS = {
  sm: "dialogo-ancho-sm",
  md: "dialogo-ancho-md",
  lg: "dialogo-ancho-lg",
  xl: "dialogo-ancho-xl",
};

// Modal con <dialog> nativo: atrapa el foco, cierra con Esc y devuelve el foco al salir.
export default function Modal({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  children,
  pie,
  ancho = "md",
  lateral = false,
  cerrarAlFondo = true,
  clasePanel = "",
  claseCuerpo = "",
}) {
  const ref = useRef(null);
  const idTitulo = useId();

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (abierto && !dialogo.open) dialogo.showModal();
    if (!abierto && dialogo.open) dialogo.close();
  }, [abierto]);

  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    const alCancelar = (evento) => {
      evento.preventDefault();
      onCerrar?.();
    };
    dialogo.addEventListener("cancel", alCancelar);
    return () => dialogo.removeEventListener("cancel", alCancelar);
  }, [onCerrar]);

  const alClicFondo = (evento) => {
    if (cerrarAlFondo && evento.target === ref.current) onCerrar?.();
  };

  return (
    <dialog
      ref={ref}
      className={`dialogo ${lateral ? "dialogo-lateral" : `dialogo-centrado ${ANCHOS[ancho] || ANCHOS.md}`}`}
      aria-labelledby={titulo ? idTitulo : undefined}
      onClick={alClicFondo}
    >
      <div className={`dialogo-panel ${clasePanel}`}>
        {(titulo || descripcion || onCerrar) && (
          <header
            className={`dialogo-cabecera ${clasePanel ? "border-white/10" : ""}`}
          >
            <div className="min-w-0">
              {titulo && (
                <h2
                  id={idTitulo}
                  className={`font-display text-xl font-semibold leading-tight sm:text-2xl ${clasePanel ? "text-crema" : "text-tinta"}`}
                >
                  {titulo}
                </h2>
              )}
              {descripcion && (
                <p
                  className={`mt-1 text-sm ${clasePanel ? "text-crema/60" : "text-tinta/60"}`}
                >
                  {descripcion}
                </p>
              )}
            </div>
            {onCerrar && (
              <button
                type="button"
                className={`btn-icono -mr-2 -mt-1 shrink-0 ${clasePanel ? "text-crema/70 hover:bg-white/10 hover:text-crema" : ""}`}
                onClick={onCerrar}
                aria-label="Cerrar"
              >
                <FiX size={20} />
              </button>
            )}
          </header>
        )}
        <div className={`dialogo-cuerpo ${claseCuerpo}`}>{children}</div>
        {pie && <footer className={`dialogo-pie ${clasePanel ? "border-white/10 bg-black/20" : ""}`}>{pie}</footer>}
      </div>
    </dialog>
  );
}
