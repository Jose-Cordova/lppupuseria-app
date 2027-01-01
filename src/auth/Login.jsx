import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { FiAlertCircle, FiEye, FiEyeOff, FiInfo, FiLoader, FiLogIn } from "react-icons/fi";
import { useAuth } from "./useAuth";
import { useToast } from "../components/ui/useToast";
import Campo from "../components/ui/Campo";
import Marca from "../components/Marca";
import PupusaIlustracion from "../components/PupusaIlustracion";
import { mensajeError } from "../utils/formato";
import { erroresDeApi, repartirErrores } from "../utils/erroresCampos";

// Usuarios de ejemplo creados por la migración V2 (solo para la demostración académica).
const DEMO = [
  { rol: "Administrador", email: "admin@lppupuseria.com", password: "Admin1234" },
  { rol: "Vendedor", email: "vendedor@lppupuseria.com", password: "Vendedor1234" },
];

const destinoSeguro = (valor) =>
  typeof valor === "string" && valor.startsWith("/panel") ? valor : "/panel/pedidos";

const PATRON_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { usuario, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState("");
  const [erroresCampos, setErroresCampos] = useState({ email: "", password: "" });

  const sesionExpirada = params.get("session") === "expired";
  const from = params.get("from");
  const destino = destinoSeguro(from);

  if (usuario) return <Navigate to={destino} replace />;

  const cambiar = (campo, valor) => {
    if (campo === "email") setEmail(valor);
    else setPassword(valor);
    setErroresCampos((prev) => ({ ...prev, [campo]: "" }));
    setErrorGeneral("");
  };

  const usarDemo = (u) => {
    setEmail(u.email);
    setPassword(u.password);
    setErroresCampos({ email: "", password: "" });
    setErrorGeneral("");
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    if (enviando) return;

    const campos = { email: "", password: "" };
    if (!email.trim()) campos.email = "El correo es obligatorio.";
    else if (!PATRON_EMAIL.test(email.trim())) campos.email = "El correo no tiene un formato válido.";
    if (!password) campos.password = "La contraseña es obligatoria.";
    if (campos.email || campos.password) {
      setErroresCampos(campos);
      return;
    }

    setEnviando(true);
    setErrorGeneral("");
    setErroresCampos({ email: "", password: "" });
    try {
      const datos = await login(email, password);
      toast.exito(
        `Hola, ${datos.nombre}`,
        `Sesión iniciada como ${datos.rol === "ADMIN" ? "Administrador" : "Vendedor"}.`,
      );
      navigate(destino, { replace: true });
    } catch (error) {
      const apiErrors = erroresDeApi(error);
      if (apiErrors) {
        const rep = repartirErrores(apiErrors, { email: "", password: "" });
        setErroresCampos(rep.campos);
      } else if (error?.response?.status === 401) {
        setErrorGeneral("Correo o contraseña incorrectos. Revisa tus datos e intenta de nuevo.");
      } else {
        setErrorGeneral(mensajeError(error, "No se pudo iniciar sesión."));
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_.95fr]">
      {/* Lado visual */}
      <aside className="fondo-comal relative hidden flex-col justify-between overflow-hidden p-10 text-crema lg:flex xl:p-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(#FCFDF7 1px, transparent 1px)", backgroundSize: "22px 22px" }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute -left-20 top-1/3 h-72 w-72 rounded-full bg-maiz/20 blur-3xl animate-flotar-lento" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-16 bottom-10 h-80 w-80 rounded-full bg-turquesa/25 blur-3xl animate-flotar"
          style={{ animationDelay: "-2s" }}
          aria-hidden="true"
        />
        <Link to="/" className="relative w-fit" aria-label="Volver al menú">
          <Marca />
        </Link>

        <div className="relative max-w-md">
          <div className="mb-8 flex items-end gap-4">
            <PupusaIlustracion variante="revuelta" className="h-28 w-28 -rotate-6 drop-shadow-2xl" />
            <PupusaIlustracion variante="loroco" className="h-20 w-20 translate-y-2 rotate-6 drop-shadow-2xl" />
          </div>
          <p className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.02em] xl:text-5xl">
            La cola de la cocina, en orden y sin cuadernos.
          </p>
          <p className="mt-4 text-base leading-relaxed text-crema/60">
            Panel interno de LPPupusería: pedidos por orden de llegada, control de insumos y
            catálogo de pupusas.
          </p>
        </div>

        <p className="relative text-xs text-crema/35">
          Proyecto académico · Spring Boot + React + PostgreSQL
        </p>
      </aside>

      {/* Formulario */}
      <main className="flex flex-col justify-center bg-masa px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Link to="/" aria-label="Volver al menú">
              <Marca />
            </Link>
            <Link to="/" className="text-sm font-semibold text-terracota hover:underline">
              Ver menú
            </Link>
          </div>

          <p className="etiqueta">Panel interno</p>
          <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-tinta">
            Inicia sesión
          </h1>
          <p className="mt-2 text-sm text-tinta/60">
            Administra pedidos, insumos y productos de la pupusería.
          </p>

          {sesionExpirada && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-info/25 bg-info-bg px-3.5 py-3 text-sm text-info"
            >
              <FiInfo className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
              <span>Tu sesión expiró o el token ya no es válido. Inicia sesión de nuevo.</span>
            </div>
          )}

          {errorGeneral && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-peligro/25 bg-peligro-bg px-3.5 py-3 text-sm text-peligro"
            >
              <FiAlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
              <span>{errorGeneral}</span>
            </div>
          )}

          <form onSubmit={enviar} noValidate className="mt-6 space-y-4">
            <Campo etiqueta="Correo electrónico" htmlFor="email" error={erroresCampos.email} requerido>
              <input
                id="email"
                type="email"
                className="campo"
                value={email}
                autoComplete="username"
                inputMode="email"
                placeholder="tu@lppupuseria.com"
                aria-invalid={Boolean(erroresCampos.email)}
                aria-describedby={erroresCampos.email ? "email-error" : undefined}
                onChange={(e) => cambiar("email", e.target.value)}
                disabled={enviando}
              />
            </Campo>

            <Campo etiqueta="Contraseña" htmlFor="password" error={erroresCampos.password} requerido>
              <div className="relative">
                <input
                  id="password"
                  type={mostrarPassword ? "text" : "password"}
                  className="campo pr-12"
                  value={password}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={Boolean(erroresCampos.password)}
                  aria-describedby={erroresCampos.password ? "password-error" : undefined}
                  onChange={(e) => cambiar("password", e.target.value)}
                  disabled={enviando}
                />
                <button
                  type="button"
                  className="btn-icono absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2"
                  onClick={() => setMostrarPassword((v) => !v)}
                  aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={mostrarPassword}
                >
                  {mostrarPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </Campo>

            <button type="submit" className="btn btn-primario w-full" disabled={enviando}>
              {enviando ? (
                <>
                  <FiLoader className="animate-spin" size={18} aria-hidden="true" /> Entrando…
                </>
              ) : (
                <>
                  <FiLogIn size={18} aria-hidden="true" /> Entrar al panel
                </>
              )}
            </button>
          </form>

          <div className="mt-8 rounded-2xl border border-dashed border-borde-fuerte bg-papel/70 p-4">
            <p className="etiqueta">Usuarios de prueba</p>
            <p className="mt-1 text-xs leading-relaxed text-tinta/50">
              Datos de ejemplo de la base. Toca uno para completar el formulario.
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {DEMO.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => usarDemo(u)}
                  className="rounded-xl border border-borde bg-papel px-3 py-2.5 text-left transition hover:border-terracota/40 hover:bg-crema"
                >
                  <span className="block text-sm font-semibold text-tinta">{u.rol}</span>
                  <span className="block truncate text-xs text-tinta/55">{u.email}</span>
                  <span className="block text-xs text-tinta/40">Contraseña: {u.password}</span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-tinta/50">
            <Link to="/" className="enlace">
              ← Volver al menú
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
