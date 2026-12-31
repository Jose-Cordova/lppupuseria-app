import { Link } from "react-router-dom";
import Marca from "../components/Marca";

export default function NoEncontrado() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-masa px-6 text-center">
      <Link to="/" aria-label="LPPupusería, ir al inicio">
        <Marca />
      </Link>
      <p className="mt-10 font-display text-7xl font-semibold leading-none text-terracota">404</p>
      <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-tinta sm:text-3xl">
        Esta página se quedó sin masa
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-tinta/60">
        La dirección que buscas no existe o cambió de lugar. Vuelve al menú para armar tu pedido
        o entra al panel si eres parte del equipo.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn btn-primario">
          Ver el menú
        </Link>
        <Link to="/login" className="btn btn-secundario">
          Ingresar al panel
        </Link>
      </div>
    </div>
  );
}
