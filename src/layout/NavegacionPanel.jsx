import { Link, NavLink } from "react-router-dom";
import {
  FiClipboard,
  FiExternalLink,
  FiGrid,
  FiLayers,
  FiLogOut,
  FiPackage,
} from "react-icons/fi";
import Marca from "../components/Marca";

const ICONOS = {
  dashboard: FiGrid,
  pedidos: FiClipboard,
  productos: FiPackage,
  insumos: FiLayers,
};

export default function NavegacionPanel({
  items = [],
  usuario,
  onCerrarSesion,
  onNavegar,
  className = "",
}) {
  const iniciales = (usuario?.nombre || "?")
    .split(" ")
    .filter(Boolean)
    .map((parte) => parte[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const etiquetaRol = usuario?.rol === "ADMIN" ? "Administrador" : "Vendedor";

  return (
    <div className={`flex h-full min-h-0 flex-col ${className}`}>
      <div className="flex items-center px-5 pb-6 pt-6">
        <Link
          to="/"
          onClick={onNavegar}
          className="text-crema"
          aria-label="LPPupusería, ir al catálogo"
        >
          <Marca />
        </Link>
      </div>

      <p className="px-6 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-crema/35">
        Operación
      </p>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Navegación del panel">
        {items.map((item) => {
          const Icono = ICONOS[item.icono] || FiGrid;
          return (
            <NavLink
              key={item.a}
              to={item.a}
              onClick={onNavegar}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-maiz text-comal shadow-sm"
                    : "text-crema/65 hover:bg-white/[0.07] hover:text-crema"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icono
                    size={18}
                    className={isActive ? "text-comal" : "text-crema/50 group-hover:text-maiz"}
                    aria-hidden="true"
                  />
                  {item.etiqueta}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-4 px-3">
        <Link
          to="/"
          onClick={onNavegar}
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-crema/60 transition hover:bg-white/[0.07] hover:text-crema"
        >
          <FiExternalLink size={18} className="text-crema/45" aria-hidden="true" /> Ver catálogo
        </Link>
      </div>

      <div className="m-3 mt-4 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-terracota font-display text-sm font-semibold text-crema">
            {iniciales}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-crema">{usuario?.nombre}</p>
            <p className="truncate text-xs text-crema/45">
              {etiquetaRol} · {usuario?.email}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCerrarSesion}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold text-crema/70 transition hover:border-peligro/40 hover:bg-peligro/15 hover:text-crema"
        >
          <FiLogOut size={14} aria-hidden="true" /> Cerrar sesión
        </button>
      </div>
    </div>
  );
}
