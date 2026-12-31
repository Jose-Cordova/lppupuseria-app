import { Link } from "react-router-dom";
import { FiLock } from "react-icons/fi";

export default function SinPermiso() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center py-14 text-center sm:py-20">
      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-peligro-bg text-peligro">
        <FiLock size={28} aria-hidden="true" />
      </span>
      <p className="etiqueta mt-5 text-peligro">Error 403 · Acceso denegado</p>
      <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-tinta sm:text-4xl">
        Esta sección es solo para administradores
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-tinta/60">
        Tu cuenta tiene el rol de vendedor. Puedes ver los pedidos y cambiar su estado, pero la
        gestión de productos, insumos y el dashboard están reservados para el rol ADMIN. La API
        también rechaza estas acciones con un 403.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/panel/pedidos" className="btn btn-primario">
          Ir a pedidos
        </Link>
        <Link to="/" className="btn btn-secundario">
          Ver catálogo
        </Link>
      </div>
    </div>
  );
}
