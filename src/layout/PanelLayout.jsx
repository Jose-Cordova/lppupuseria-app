import { useCallback, useMemo, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { FiMenu } from "react-icons/fi";
import { useAuth } from "../auth/useAuth";
import Modal from "../components/ui/Modal";
import Marca from "../components/Marca";
import NavegacionPanel from "./NavegacionPanel";
import { itemsParaRol } from "./sidebar.config";
import { confirmar } from "../utils/alertas";

export default function PanelLayout() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const items = useMemo(() => itemsParaRol(usuario?.rol), [usuario?.rol]);

  const cerrarSesion = useCallback(async () => {
    const confirmado = await confirmar({
      titulo: "¿Cerrar sesión?",
      texto: "Volverás a la pantalla de ingreso.",
      boton: "Cerrar sesión",
    });
    if (!confirmado) return;
    logout();
    navigate("/login", { replace: true });
  }, [logout, navigate]);

  return (
    <div className="min-h-dvh bg-masa">
      {/* Menú lateral fijo en escritorio */}
      <aside className="fondo-comal fixed inset-y-0 left-0 z-30 hidden w-72 border-r border-white/10 text-crema lg:block">
        <NavegacionPanel
          items={items}
          usuario={usuario}
          onCerrarSesion={cerrarSesion}
          className="h-full"
        />
      </aside>

      {/* Barra superior en móvil y tablet */}
      <header className="fondo-comal sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-white/10 px-4 text-crema lg:hidden">
        <button
          type="button"
          className="btn-icono -ml-1 text-crema/80 hover:bg-white/10 hover:text-crema"
          onClick={() => setMenuAbierto(true)}
          aria-label="Abrir menú de navegación"
        >
          <FiMenu size={22} />
        </button>
        <Marca tamano="sm" />
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-crema/75">
          {usuario?.rol === "ADMIN" ? "Admin" : "Vendedor"}
        </span>
      </header>

      <div className="lg:pl-72">
        <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Menú lateral móvil */}
      <Modal
        abierto={menuAbierto}
        onCerrar={() => setMenuAbierto(false)}
        titulo="Menú"
        lateral
        clasePanel="fondo-comal text-crema"
        claseCuerpo="p-0"
      >
        <NavegacionPanel
          items={items}
          usuario={usuario}
          onCerrarSesion={() => {
            setMenuAbierto(false);
            cerrarSesion();
          }}
          onNavegar={() => setMenuAbierto(false)}
          className="min-h-full"
        />
      </Modal>
    </div>
  );
}
