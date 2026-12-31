import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiEye,
  FiPlay,
  FiInbox,
  FiLoader,
  FiRefreshCw,
  FiSearch,
} from "react-icons/fi";
import BadgeEstado from "../../components/ui/BadgeEstado";
import EstadoVacio from "../../components/ui/EstadoVacio";
import Paginacion from "../../components/ui/Paginacion";
import DetallePedidoDialog from "../../components/pedidos/DetallePedidoDialog";
import { useToast } from "../../components/ui/useToast";
import { useListaPaginada } from "../../utils/useListaPaginada";
import {
  ESTADOS_PEDIDO,
  ESTILO_ESTADO,
  ETIQUETA_ESTADO,
  SIGUIENTE_ESTADO,
  esCancelable,
} from "../../utils/estadosPedido";
import { fechaHora } from "../../utils/fechaSV";
import { mensajeError, moneda } from "../../utils/formato";
import { resumenAjustes } from "../../utils/whatsapp";
import { confirmar } from "../../utils/alertas";
import * as pedidoService from "../../services/pedidoService";

const ORDENES = [
  { valor: "", etiqueta: "Llegada: más antiguos primero" },
  { valor: "creadoEn,desc", etiqueta: "Más recientes primero" },
  { valor: "total,desc", etiqueta: "Total: mayor primero" },
  { valor: "total,asc", etiqueta: "Total: menor primero" },
  { valor: "clienteNombre,asc", etiqueta: "Cliente (A–Z)" },
];

const ICONO_SIGUIENTE = {
  EN_PREPARACION: FiPlay,
  LISTO: FiCheckCircle,
  ENTREGADO: FiCheck,
};

const chipFiltro = (activo) =>
  `inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
    activo
      ? "border-tinta bg-tinta text-crema"
      : "border-borde bg-papel text-tinta/60 hover:border-borde-fuerte hover:text-tinta"
  }`;

export default function PedidosPage() {
  const toast = useToast();
  const lista = useListaPaginada(pedidoService.listar, { estado: "" }, { tamano: 8, orden: "" });
  const { recargar } = lista;

  const [accionandoId, setAccionandoId] = useState(null);
  const [detalle, setDetalle] = useState(null);
  const [accionandoDetalle, setAccionandoDetalle] = useState(false);
  const [errorDetalle, setErrorDetalle] = useState("");

  // Refresco periódico del tablero (los pedidos nuevos entran como pendientes).
  useEffect(() => {
    const id = window.setInterval(() => recargar(), 45000);
    return () => window.clearInterval(id);
  }, [recargar]);

  const aplicarCambio = async (pedido, nuevoEstado, desdeDetalle = false) => {
    if (desdeDetalle) {
      setAccionandoDetalle(true);
      setErrorDetalle("");
    } else {
      setAccionandoId(pedido.id);
    }

    try {
      const actualizado = await pedidoService.cambiarEstado(pedido.id, nuevoEstado);
      if (desdeDetalle) setDetalle(actualizado);
      toast.exito(
        `Pedido #${actualizado.id}`,
        `Ahora está en estado ${ETIQUETA_ESTADO[actualizado.estado]}.`,
      );
      recargar();
    } catch (error) {
      const mensaje = mensajeError(error, "No se pudo cambiar el estado del pedido.");
      const esConflicto = error?.response?.status === 409;
      if (desdeDetalle) {
        setErrorDetalle(esConflicto ? `Conflicto de estado: ${mensaje}` : mensaje);
        try {
          const fresco = await pedidoService.obtener(pedido.id);
          setDetalle(fresco);
        } catch {
          // Si tampoco se puede consultar, se queda el pedido visible.
        }
      } else {
        toast.error(
          esConflicto ? "Conflicto de estado" : "No se pudo actualizar el pedido",
          mensaje,
        );
      }
      recargar();
    } finally {
      if (desdeDetalle) setAccionandoDetalle(false);
      else setAccionandoId(null);
    }
  };

  const cancelarPedido = async (pedido) => {
    const confirmado = await confirmar({
      titulo: `¿Cancelar el pedido #${pedido.id}?`,
      texto:
        "Se devolverá al inventario el stock de los insumos usados. Un pedido cancelado ya no se puede modificar.",
      boton: "Sí, cancelar pedido",
      peligro: true,
    });
    if (!confirmado) return;
    await aplicarCambio(pedido, "CANCELADO", false);
  };

  const abrirDetalle = (pedido) => {
    setErrorDetalle("");
    setDetalle(pedido);
  };

  const cerrarDetalle = () => {
    setDetalle(null);
    setErrorDetalle("");
  };

  const hayFiltros = Boolean(lista.filtros.estado || lista.textoBuscar.trim());
  const filas = lista.filas;

  return (
    <div>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta">Cocina y mostrador</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-tinta sm:text-4xl">
            Pedidos
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-tinta/60">
            Se atienden por orden de llegada. Los pedidos nuevos del catálogo entran como
            pendientes; avanza su estado o cancélalos si es necesario.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secundario self-start sm:self-auto"
          onClick={recargar}
          disabled={lista.cargando}
        >
          <FiRefreshCw
            size={16}
            className={lista.cargando ? "animate-spin" : ""}
            aria-hidden="true"
          />
          Actualizar
        </button>
      </header>

      {/* Filtros */}
      <div className="tarjeta mb-6 space-y-4 p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Buscar pedidos por cliente o teléfono</span>
            <FiSearch
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/35"
              size={17}
              aria-hidden="true"
            />
            <input
              type="search"
              className="campo pl-10"
              placeholder="Buscar por cliente o teléfono…"
              value={lista.textoBuscar}
              onChange={(e) => lista.setBuscar(e.target.value)}
            />
          </label>
          <label className="block lg:w-64">
            <span className="sr-only">Ordenar pedidos</span>
            <select
              className="campo"
              value={lista.orden}
              onChange={(e) => lista.setOrden(e.target.value)}
            >
              {ORDENES.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.etiqueta}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por estado">
          <button
            type="button"
            onClick={() => lista.setFiltro("estado", "")}
            aria-pressed={lista.filtros.estado === ""}
            className={chipFiltro(lista.filtros.estado === "")}
          >
            Todos
          </button>
          {ESTADOS_PEDIDO.map((estado) => (
            <button
              key={estado}
              type="button"
              onClick={() => lista.setFiltro("estado", estado)}
              aria-pressed={lista.filtros.estado === estado}
              className={chipFiltro(lista.filtros.estado === estado)}
            >
              {ETIQUETA_ESTADO[estado]}
            </button>
          ))}
        </div>
      </div>

      {lista.error && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-peligro/25 bg-peligro-bg px-4 py-3 text-sm text-peligro"
        >
          <span className="flex items-start gap-2">
            <FiAlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
            {mensajeError(lista.error, "No se pudieron cargar los pedidos.")}
          </span>
          <button type="button" className="btn btn-secundario btn-sm" onClick={recargar}>
            Reintentar
          </button>
        </div>
      )}

      <div className="relative">
        {lista.cargando && filas.length > 0 && (
          <div
            className="absolute inset-x-0 -top-3 h-0.5 overflow-hidden rounded bg-maiz/20"
            aria-hidden="true"
          >
            <span className="block h-full w-1/3 animate-pulse rounded bg-maiz" />
          </div>
        )}

        {lista.cargando && filas.length === 0 && !lista.error ? (
          <div className="space-y-3" aria-label="Cargando pedidos">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-2xl border border-borde bg-papel/70"
              />
            ))}
          </div>
        ) : filas.length === 0 && !lista.error ? (
          <div className="tarjeta fondo-papel">
            <EstadoVacio
              icono={FiInbox}
              titulo={hayFiltros ? "Sin resultados" : "Todavía no hay pedidos"}
              descripcion={
                hayFiltros
                  ? "Ningún pedido coincide con los filtros seleccionados."
                  : "Cuando un cliente haga un pedido desde el catálogo, aparecerá aquí por orden de llegada."
              }
            >
              {hayFiltros ? (
                <button type="button" className="btn btn-secundario" onClick={lista.limpiarFiltros}>
                  Limpiar filtros
                </button>
              ) : (
                <Link to="/" className="btn btn-primario">
                  Abrir catálogo
                </Link>
              )}
            </EstadoVacio>
          </div>
        ) : (
          <div className="space-y-3">
            {filas.map((pedido) => {
              const estilo = ESTILO_ESTADO[pedido.estado] || ESTILO_ESTADO.PENDIENTE;
              const siguiente = SIGUIENTE_ESTADO[pedido.estado];
              const IconoSiguiente = siguiente ? ICONO_SIGUIENTE[siguiente.estado] : null;
              const ocupado = accionandoId === pedido.id;

              return (
                <article
                  key={pedido.id}
                  className={`tarjeta border-l-4 ${estilo.borde} p-4 sm:p-5`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-2xl font-semibold leading-none text-tinta">
                          #{pedido.id}
                        </h2>
                        <BadgeEstado estado={pedido.estado} />
                      </div>
                      <p className="mt-2 font-semibold text-tinta">{pedido.clienteNombre}</p>
                      <p className="mt-0.5 text-sm text-tinta/55">
                        {pedido.clienteTelefono || "Sin teléfono"} · {fechaHora(pedido.creadoEn)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="etiqueta">Total</p>
                      <p className="font-display text-2xl font-semibold leading-tight tabular-nums text-tinta">
                        {moneda(pedido.total)}
                      </p>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 rounded-xl bg-crema/70 p-3 text-sm">
                    {pedido.detalles.map((detalle) => (
                      <li key={detalle.id} className="flex flex-wrap items-baseline gap-x-1.5">
                        <span className="font-semibold tabular-nums">{detalle.cantidad}×</span>
                        <span className="font-medium text-tinta">{detalle.productoNombre}</span>
                        {detalle.ajustes?.length > 0 && (
                          <span className="text-xs text-tinta/50">
                            ({resumenAjustes(detalle.ajustes)})
                          </span>
                        )}
                        <span className="ml-auto text-xs font-semibold tabular-nums text-tinta/55">
                          {moneda(detalle.subtotal)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {pedido.notas && (
                    <p className="mt-3 text-sm text-tinta/70">
                      <span className="font-semibold text-tinta">Notas:</span> {pedido.notas}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    {siguiente && (
                      <button
                        type="button"
                        className="btn btn-primario btn-sm"
                        disabled={ocupado}
                        onClick={() => aplicarCambio(pedido, siguiente.estado)}
                      >
                        {ocupado ? (
                          <FiLoader className="animate-spin" size={15} aria-hidden="true" />
                        ) : (
                          IconoSiguiente && <IconoSiguiente size={15} aria-hidden="true" />
                        )}
                        {siguiente.accion}
                      </button>
                    )}
                    {esCancelable(pedido.estado) && (
                      <button
                        type="button"
                        className="btn btn-peligro btn-sm"
                        disabled={ocupado}
                        onClick={() => cancelarPedido(pedido)}
                      >
                        Cancelar
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-fantasma btn-sm ml-auto"
                      onClick={() => abrirDetalle(pedido)}
                    >
                      <FiEye size={15} aria-hidden="true" /> Ver detalle
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {lista.total > 0 && (
        <div className="mt-5">
          <Paginacion
            pagina={lista.pagina}
            totalPaginas={lista.totalPaginas}
            total={lista.total}
            tamano={lista.tamano}
            onCambiar={(p) => lista.setPagina(p)}
            singular="pedido"
            plural="pedidos"
          />
        </div>
      )}

      {detalle && (
        <DetallePedidoDialog
          key={`${detalle.id}-${detalle.estado}`}
          abierto
          pedido={detalle}
          onCerrar={cerrarDetalle}
          onCambiarEstado={(pedido, nuevo) => aplicarCambio(pedido, nuevo, true)}
          onCancelar={(pedido) => aplicarCambio(pedido, "CANCELADO", true)}
          accionando={accionandoDetalle}
          error={errorDetalle}
        />
      )}
    </div>
  );
}
