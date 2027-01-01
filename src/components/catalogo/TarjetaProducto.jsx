import { FiPlus, FiSliders } from "react-icons/fi";
import PupusaIlustracion from "../PupusaIlustracion";
import { moneda, numero } from "../../utils/formato";

const FONDOS = [
  "from-[#FFD166] via-[#FFB703] to-[#E88700]",
  "from-[#FF9E7A] via-[#F8633F] to-[#C9351A]",
  "from-[#8DE3DA] via-[#2CC0B3] to-[#0B837B]",
  "from-[#CDEE9E] via-[#86CE4E] to-[#4E942E]",
  "from-[#FFC0D3] via-[#FF86A8] to-[#D34A75]",
];

export default function TarjetaProducto({ producto, indice = 0, onPersonalizar, onAgregarRapido }) {
  const fondo = FONDOS[(producto.id ?? indice) % FONDOS.length];
  const lleva = (producto.insumos || [])
    .map((i) => `${i.insumoNombre} (${numero(i.cantidad)} ${i.unidadMedida})`)
    .join(" · ");

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-borde bg-papel shadow-papel transition duration-200 hover:-translate-y-1 hover:border-turquesa/40 hover:shadow-[0_24px_46px_-24px_rgba(6,59,54,.55)]">
      <div className={`relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${fondo}`}>
        {producto.imagenUrl ? (
          <>
            <img
              src={producto.imagenUrl}
              alt={producto.nombre}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-comal/45 via-transparent to-transparent"
              aria-hidden="true"
            />
          </>
        ) : (
          <>
            <div
              className="absolute inset-0 opacity-25"
              style={{ backgroundImage: "radial-gradient(#FFFFFF 1.2px, transparent 1.2px)", backgroundSize: "14px 14px" }}
              aria-hidden="true"
            />
            <div className="absolute -bottom-10 -right-8 h-32 w-32 rounded-full bg-white/20 blur-2xl transition duration-300 group-hover:scale-125" aria-hidden="true" />
            <PupusaIlustracion
              variante={producto.nombre}
              className="relative h-32 w-32 drop-shadow-[0_12px_16px_rgba(6,59,54,.32)] transition duration-300 group-hover:-rotate-6 group-hover:scale-105"
            />
          </>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-comal/95 px-3 py-1 font-display text-sm font-bold text-maiz shadow-sm tabular-nums">
          {moneda(producto.precio)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-bold leading-tight text-tinta">{producto.nombre}</h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-tinta/65">
          {producto.descripcion || "Hecha al momento en el comal."}
        </p>
        {lleva && (
          <p className="mt-3 text-xs leading-relaxed text-tinta/55">
            <span className="font-semibold text-tinta/75">Lleva:</span> {lleva}
          </p>
        )}
        <div className="mt-4 flex items-center gap-2">
          <button type="button" className="btn btn-primario flex-1" onClick={() => onPersonalizar(producto)}>
            <FiSliders size={16} aria-hidden="true" /> Personalizar
          </button>
          <button
            type="button"
            className="btn btn-secundario shrink-0 px-3"
            onClick={() => onAgregarRapido(producto)}
            aria-label={`Agregar ${producto.nombre} sin cambios`}
            title="Agregar sin cambios"
          >
            <FiPlus size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
