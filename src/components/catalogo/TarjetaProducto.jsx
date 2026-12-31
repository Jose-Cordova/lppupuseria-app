import { FiPlus, FiSliders } from "react-icons/fi";
import PupusaIlustracion from "../PupusaIlustracion";
import { moneda, numero } from "../../utils/formato";

const FONDOS = [
  "from-[#F6D58C] via-[#EFBE63] to-[#D99A3B]",
  "from-[#F3D9B0] via-[#E8B679] to-[#C98A4C]",
  "from-[#E9D9A8] via-[#D9BB6A] to-[#B98A3C]",
  "from-[#DDE5C4] via-[#BCCB8E] to-[#8FA65C]",
  "from-[#F2C9A8] via-[#E3A273] to-[#C77744]",
];

export default function TarjetaProducto({ producto, indice = 0, onPersonalizar, onAgregarRapido }) {
  const fondo = FONDOS[(producto.id ?? indice) % FONDOS.length];
  const lleva = (producto.insumos || [])
    .map((i) => `${i.insumoNombre} (${numero(i.cantidad)} ${i.unidadMedida})`)
    .join(" · ");

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-borde bg-papel shadow-papel transition duration-200 hover:-translate-y-0.5 hover:shadow-dialogo">
      <div className={`relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${fondo}`}>
        <div
          className="absolute inset-0 opacity-[0.16]"
          style={{ backgroundImage: "radial-gradient(#2B1D16 1px, transparent 1px)", backgroundSize: "14px 14px" }}
          aria-hidden="true"
        />
        <PupusaIlustracion
          variante={producto.nombre}
          className="h-32 w-32 drop-shadow-[0_12px_16px_rgba(36,23,17,.28)] transition duration-300 group-hover:rotate-6 group-hover:scale-105"
        />
        <span className="absolute right-3 top-3 rounded-full bg-comal/90 px-3 py-1 font-display text-sm font-semibold text-maiz shadow-sm tabular-nums">
          {moneda(producto.precio)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl font-semibold leading-tight text-tinta">{producto.nombre}</h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-tinta/60">
          {producto.descripcion || "Hecha al momento en el comal."}
        </p>
        {lleva && (
          <p className="mt-3 text-xs leading-relaxed text-tinta/55">
            <span className="font-semibold text-tinta/70">Lleva:</span> {lleva}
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
