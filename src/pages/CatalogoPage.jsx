import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiArrowDown,
  FiCheckCircle,
  FiClock,
  FiGrid,
  FiRefreshCw,
  FiSearch,
  FiShoppingBag,
  FiSliders,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../auth/useAuth";
import { useToast } from "../components/ui/useToast";
import Marca from "../components/Marca";
import TarjetaProducto from "../components/catalogo/TarjetaProducto";
import PersonalizarDialog from "../components/catalogo/PersonalizarDialog";
import CarritoDrawer from "../components/catalogo/CarritoDrawer";
import EstadoVacio from "../components/ui/EstadoVacio";
import Paginacion from "../components/ui/Paginacion";
import { useCarrito } from "../hooks/useCarrito";
import { useListaPaginada } from "../utils/useListaPaginada";
import { moneda, mensajeError, redondear2 } from "../utils/formato";
import { traerTodo } from "../services/helpers";
import * as productoService from "../services/productoService";

const ACENTOS_PASOS = [
  { numero: "bg-maiz text-comal", halo: "bg-maiz/25", borde: "hover:border-maiz" },
  { numero: "bg-terracota text-white", halo: "bg-terracota/15", borde: "hover:border-terracota" },
  { numero: "bg-turquesa text-white", halo: "bg-turquesa/15", borde: "hover:border-turquesa" },
];

const PASOS = [
  {
    titulo: "Elige y personaliza",
    texto:
      "Abre una pupusa, quita de la receta lo que no te guste y agrega extras por unidad de medida.",
  },
  {
    titulo: "Confirma tu pedido",
    texto:
      "Escribe tu nombre, teléfono y notas. Reservamos los insumos y tu pedido entra a la cola de la cocina.",
  },
  {
    titulo: "Llega a la cocina",
    texto:
      "Tu pedido entra directo a la cola de la pupusería. No tienes que enviar nada más.",
  },
];

export default function CatalogoPage() {
  const { usuario } = useAuth();
  const toast = useToast();
  const carrito = useCarrito();

  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [productoPersonalizar, setProductoPersonalizar] = useState(null);
  const [todosProductos, setTodosProductos] = useState([]);

  const lista = useListaPaginada(productoService.listarCatalogo, {}, { tamano: 6, orden: "nombre,asc" });

  // Todos los productos del catálogo para conocer qué insumos se pueden agregar como extra.
  useEffect(() => {
    let vigente = true;
    traerTodo(productoService.listarCatalogo, {}, 100)
      .then((productos) => {
        if (vigente) setTodosProductos(productos);
      })
      .catch(() => {
        // Si falla, el catálogo paginado muestra su propio error.
      });
    return () => {
      vigente = false;
    };
  }, []);

  const extrasCatalogo = useMemo(() => {
    const mapa = new Map();
    todosProductos.forEach((producto) => {
      (producto.insumos || []).forEach((insumo) => {
        if (!mapa.has(insumo.insumoId)) {
          mapa.set(insumo.insumoId, {
            insumoId: insumo.insumoId,
            nombre: insumo.insumoNombre,
            unidadMedida: insumo.unidadMedida,
            precioExtra: Number(insumo.precioExtra),
          });
        }
      });
    });
    return [...mapa.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }, [todosProductos]);

  const alAgregar = (item) => {
    carrito.agregar(item);
    setProductoPersonalizar(null);
    toast.exito("Agregado a tu pedido", `${item.cantidad} × ${item.nombre}`);
  };

  const agregarRapido = (producto) => {
    const precio = redondear2(Number(producto.precio));
    carrito.agregar({
      clave: `${producto.id}||`,
      productoId: producto.id,
      nombre: producto.nombre,
      precioBase: precio,
      cantidad: 1,
      quitar: [],
      agregar: [],
      precioUnitario: precio,
      subtotal: precio,
    });
    toast.exito("Agregado a tu pedido", `1 × ${producto.nombre}`);
  };

  const cambiarPagina = (nueva) => {
    lista.setPagina(nueva);
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div id="inicio" className="min-h-dvh bg-masa pb-20 sm:pb-0">
      {/* Encabezado */}
      <header className="fondo-comal sticky top-0 z-40 border-b border-white/10 text-crema">
        <div
          className="h-1 w-full bg-[linear-gradient(90deg,#FFB703_0%,#FFB703_22%,#D83B1F_22%,#D83B1F_48%,#0E9F96_48%,#0E9F96_74%,#3E9B4F_74%,#3E9B4F_100%)]"
          aria-hidden="true"
        />
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <a href="#inicio" className="shrink-0" aria-label="LPPupusería, ir al inicio">
            <Marca />
          </a>
          <nav className="hidden items-center gap-1 text-sm font-medium text-crema/70 md:flex" aria-label="Principal">
            <a href="#menu" className="rounded-lg px-3 py-2 transition hover:bg-white/10 hover:text-crema">
              Menú
            </a>
            <a href="#como-pedir" className="rounded-lg px-3 py-2 transition hover:bg-white/10 hover:text-crema">
              Cómo pedir
            </a>
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-2">
            {usuario ? (
              <Link
                to="/panel/pedidos"
                className="btn btn-sm border border-crema/20 text-crema hover:bg-white/10"
              >
                <FiGrid size={15} aria-hidden="true" />
                <span className="hidden sm:inline">Ir al panel</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="btn btn-sm border border-crema/20 text-crema hover:bg-white/10"
              >
                <FiUser size={15} aria-hidden="true" />
                <span className="hidden sm:inline">Ingresar</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setCarritoAbierto(true)}
              className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-maiz px-3.5 text-sm font-bold text-comal shadow-maiz transition hover:-translate-y-0.5 hover:bg-[#FFD166] active:scale-95"
              aria-label={`Abrir mi pedido, ${carrito.cantidadTotal} unidades`}
            >
              <FiShoppingBag size={17} aria-hidden="true" />
              <span className="hidden sm:inline">Mi pedido</span>
              {carrito.cantidadTotal > 0 && (
                <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-comal px-1 text-[11px] font-bold text-maiz tabular-nums">
                  {carrito.cantidadTotal}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Portada */}
      <section className="relative overflow-hidden bg-comal text-crema">
        <div
          className="absolute inset-0 bg-cover bg-[position:62%_center] bg-no-repeat"
          style={{ backgroundImage: "url('/pupusas.jpg')" }}
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(6,59,54,.86)_0%,rgba(6,59,54,.74)_52%,rgba(6,59,54,.94)_100%)] lg:bg-[linear-gradient(90deg,#063B36_0%,rgba(6,59,54,.95)_32%,rgba(6,59,54,.64)_55%,rgba(6,59,54,.22)_82%,rgba(6,59,54,.06)_100%)]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(#FCFDF7 1px, transparent 1px)", backgroundSize: "22px 22px" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-maiz/20 blur-3xl animate-flotar-lento"
          aria-hidden="true"
        />
        <div className="relative mx-auto flex min-h-[540px] max-w-6xl items-center px-4 pb-16 pt-12 sm:px-6 lg:min-h-[620px] lg:pb-24 lg:pt-16">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-full bg-maiz px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-comal shadow-maiz">
              <span className="h-1.5 w-1.5 rounded-full bg-terracota" aria-hidden="true" />
              Pupusería salvadoreña · Hechas a mano
            </p>
            <h1 className="mt-5 font-display text-[2.7rem] font-bold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-[4.3rem]">
              Pupusas al momento, <span className="text-maiz">armadas a tu gusto.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-crema/75 sm:text-lg">
              Elige tus pupusas, quítales lo que no te gusta o súmales extras. Confirmas y tu
              pedido entra directo a la cola de la cocina; las preparamos por orden de llegada.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a href="#menu" className="btn bg-maiz font-bold text-comal shadow-maiz hover:-translate-y-0.5 hover:bg-[#FFD166]">
                Ver el menú <FiArrowDown size={16} aria-hidden="true" />
              </a>
              <a href="#como-pedir" className="btn border border-crema/25 text-crema hover:-translate-y-0.5 hover:bg-white/10">
                ¿Cómo pedir?
              </a>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-crema/60">
              <li className="flex items-center gap-2">
                <FiClock size={15} className="text-maiz" aria-hidden="true" /> Por orden de llegada
              </li>
              <li className="flex items-center gap-2">
                <FiSliders size={15} className="text-maiz" aria-hidden="true" /> Sin o con extras
              </li>
              <li className="flex items-center gap-2">
                <FiCheckCircle size={15} className="text-maiz" aria-hidden="true" /> Directo a la cocina
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Cómo pedir */}
      <section id="como-pedir" className="scroll-mt-20 border-b border-borde bg-crema">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-maiz/25 px-3 py-1 text-xs font-bold text-[#7A4A00]">
                <span className="h-1.5 w-1.5 rounded-full bg-maiz" aria-hidden="true" />
                Así de fácil
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Tres pasos y va al comal
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-tinta/55">
              Atendemos los pedidos por orden de llegada. El panel de la pupusería recibe tu
              pedido al instante.
            </p>
          </div>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {PASOS.map((paso, indice) => {
              const acento = ACENTOS_PASOS[indice % ACENTOS_PASOS.length];
              return (
                <li
                  key={paso.titulo}
                  className={`tarjeta group relative overflow-hidden p-5 transition duration-200 hover:-translate-y-1 hover:shadow-papel ${acento.borde}`}
                >
                  <span
                    className={`absolute -right-8 -top-8 h-28 w-28 rounded-full blur-2xl transition duration-300 group-hover:scale-125 ${acento.halo}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`relative inline-grid h-12 w-12 place-items-center rounded-2xl font-display text-2xl font-bold shadow-sm ${acento.numero}`}
                  >
                    {String(indice + 1).padStart(2, "0")}
                  </span>
                  <h3 className="relative mt-3 font-display text-xl font-bold text-tinta">{paso.titulo}</h3>
                  <p className="relative mt-1.5 text-sm leading-relaxed text-tinta/65">{paso.texto}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Menú */}
      <section id="menu" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-16">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-turquesa-soft px-3 py-1 text-xs font-bold text-[#075E58]">
                <span className="h-1.5 w-1.5 rounded-full bg-turquesa" aria-hidden="true" />
                El menú de hoy
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Escoge tus pupusas
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-tinta/60">
                Todas se hacen al momento en el comal. Toca{" "}
                <span className="font-semibold text-tinta/80">Personalizar</span> para armar cada
                una a tu gusto.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <label className="relative block">
                <span className="sr-only">Buscar en el menú</span>
                <FiSearch
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/35"
                  size={17}
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="campo w-full pl-10 sm:w-64"
                  placeholder="Buscar pupusa…"
                  value={lista.textoBuscar}
                  onChange={(e) => lista.setBuscar(e.target.value)}
                />
              </label>
              <label className="block">
                <span className="sr-only">Ordenar menú</span>
                <select
                  className="campo w-full sm:w-48"
                  value={lista.orden}
                  onChange={(e) => lista.setOrden(e.target.value)}
                >
                  <option value="nombre,asc">Nombre (A–Z)</option>
                  <option value="nombre,desc">Nombre (Z–A)</option>
                  <option value="precio,asc">Precio: menor primero</option>
                  <option value="precio,desc">Precio: mayor primero</option>
                </select>
              </label>
            </div>
          </div>

          <div className="relative mt-8">
            {lista.cargando && lista.filas.length > 0 && (
              <div className="absolute inset-x-0 -top-3 h-0.5 overflow-hidden rounded bg-maiz/20" aria-hidden="true">
                <span className="block h-full w-1/3 animate-pulse rounded bg-maiz" />
              </div>
            )}

            {lista.error ? (
              <div className="tarjeta fondo-papel flex flex-col items-center gap-3 px-6 py-12 text-center">
                <p className="font-display text-xl font-semibold text-tinta">No pudimos cargar el menú</p>
                <p className="max-w-md text-sm text-tinta/60">
                  {mensajeError(lista.error, "Revisa tu conexión e intenta de nuevo.")}
                </p>
                <button type="button" className="btn btn-secundario" onClick={lista.recargar}>
                  <FiRefreshCw size={15} aria-hidden="true" /> Reintentar
                </button>
              </div>
            ) : lista.cargando && lista.filas.length === 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Cargando menú">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-[390px] animate-pulse rounded-3xl border border-borde bg-papel/70" />
                ))}
              </div>
            ) : lista.filas.length === 0 ? (
              <div className="tarjeta fondo-papel">
                <EstadoVacio
                  icono={FiSearch}
                  titulo="No encontramos esa pupusa"
                  descripcion="Prueba con otra palabra o revisa todo el menú."
                >
                  <button type="button" className="btn btn-secundario" onClick={lista.limpiarFiltros}>
                    Limpiar búsqueda
                  </button>
                </EstadoVacio>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {lista.filas.map((producto, indice) => (
                  <TarjetaProducto
                    key={producto.id}
                    producto={producto}
                    indice={lista.pagina * lista.tamano + indice}
                    onPersonalizar={setProductoPersonalizar}
                    onAgregarRapido={agregarRapido}
                  />
                ))}
              </div>
            )}

            {lista.total > lista.tamano && (
              <div className="mt-8">
                <Paginacion
                  pagina={lista.pagina}
                  totalPaginas={lista.totalPaginas}
                  total={lista.total}
                  tamano={lista.tamano}
                  onCambiar={cambiarPagina}
                  singular="pupusa"
                  plural="pupusas"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Pie */}
      <footer className="fondo-comal text-crema">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.2fr_.8fr_.8fr]">
          <div>
            <Marca className="text-crema" />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-crema/60">
              Pupusas hechas a mano, con maíz de verdad y a tu gusto. Proyecto académico de
              desarrollo web full stack.
            </p>
          </div>
          <div>
            <p className="etiqueta text-crema/40">Pedir</p>
            <ul className="mt-3 space-y-2 text-sm text-crema/70">
              <li>
                <a className="transition hover:text-maiz" href="#menu">Ver el menú</a>
              </li>
              <li>
                <a className="transition hover:text-maiz" href="#como-pedir">Cómo pedir</a>
              </li>
              <li>
                <button type="button" className="transition hover:text-maiz" onClick={() => setCarritoAbierto(true)}>
                  Mi pedido
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="etiqueta text-crema/40">Equipo</p>
            <ul className="mt-3 space-y-2 text-sm text-crema/70">
              <li>
                <Link className="transition hover:text-maiz" to={usuario ? "/panel/pedidos" : "/login"}>
                  {usuario ? "Ir al panel" : "Ingresar al panel"}
                </Link>
              </li>
              <li className="text-crema/40">Hecho en El Salvador</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-crema/40 sm:px-6">
            © {new Date().getFullYear()} LPPupusería · Pedidos por orden de llegada · Total del
            pedido mostrado en dólares (USD)
          </p>
        </div>
      </footer>

      {/* Barra inferior móvil con el pedido */}
      {carrito.cantidadTotal > 0 && !carritoAbierto && (
        <div className="fixed inset-x-3 bottom-3 z-30 sm:hidden">
          <button
            type="button"
            onClick={() => setCarritoAbierto(true)}
            className="btn btn-primario w-full justify-between rounded-2xl px-5 py-3 shadow-dialogo"
          >
            <span className="flex items-center gap-2">
              <FiShoppingBag size={17} aria-hidden="true" /> Ver mi pedido ({carrito.cantidadTotal})
            </span>
            <span className="tabular-nums">{moneda(carrito.total)}</span>
          </button>
        </div>
      )}

      {productoPersonalizar && (
        <PersonalizarDialog
          key={productoPersonalizar.id}
          producto={productoPersonalizar}
          extrasCatalogo={extrasCatalogo}
          onCerrar={() => setProductoPersonalizar(null)}
          onAgregar={alAgregar}
        />
      )}
      {carritoAbierto && (
        <CarritoDrawer onCerrar={() => setCarritoAbierto(false)} carrito={carrito} />
      )}
    </div>
  );
}
