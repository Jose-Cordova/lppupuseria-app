import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

// Paginación en servidor: botones anterior/siguiente y páginas cercanas.
export default function Paginacion({ pagina, totalPaginas, total, tamano, onCambiar, singular = "registro", plural = "registros" }) {
  if (!total) return null;

  const desde = pagina * tamano + 1;
  const hasta = Math.min(total, desde + tamano - 1);

  const paginas = [];
  const inicio = Math.max(0, Math.min(pagina - 2, totalPaginas - 5));
  const fin = Math.min(totalPaginas - 1, inicio + 4);
  for (let i = inicio; i <= fin; i++) paginas.push(i);

  return (
    <nav
      className="flex flex-col items-center justify-between gap-3 sm:flex-row"
      aria-label="Paginación"
    >
      <p className="text-xs text-tinta/55">
        Mostrando <span className="font-semibold text-tinta/75 tabular-nums">{desde}–{hasta}</span> de{" "}
        <span className="font-semibold text-tinta/75 tabular-nums">{total}</span>{" "}
        {total === 1 ? singular : plural}
      </p>
      {totalPaginas > 1 && (
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="btn-icono h-9 w-9"
            onClick={() => onCambiar(pagina - 1)}
            disabled={pagina <= 0}
            aria-label="Página anterior"
          >
            <FiChevronLeft size={18} />
          </button>
          {inicio > 0 && <span className="px-1 text-xs text-tinta/40">…</span>}
          {paginas.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => onCambiar(p)}
              aria-current={p === pagina ? "page" : undefined}
              className={`h-9 min-w-[36px] rounded-lg px-2 text-sm font-semibold tabular-nums transition ${
                p === pagina
                  ? "bg-tinta text-crema"
                  : "text-tinta/65 hover:bg-tinta/[0.07] hover:text-tinta"
              }`}
            >
              {p + 1}
            </button>
          ))}
          {fin < totalPaginas - 1 && <span className="px-1 text-xs text-tinta/40">…</span>}
          <button
            type="button"
            className="btn-icono h-9 w-9"
            onClick={() => onCambiar(pagina + 1)}
            disabled={pagina >= totalPaginas - 1}
            aria-label="Página siguiente"
          >
            <FiChevronRight size={18} />
          </button>
        </div>
      )}
    </nav>
  );
}
