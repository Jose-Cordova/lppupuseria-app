import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowRight,
  FiCheckCircle,
  FiClipboard,
  FiDollarSign,
  FiRefreshCw,
  FiTrendingUp,
} from "react-icons/fi";
import BadgeEstado from "../../components/ui/BadgeEstado";
import { fechaHora, fechaLarga, hora, esHoy } from "../../utils/fechaSV";
import { mensajeError, moneda, numero, redondear2 } from "../../utils/formato";
import { ESTADOS_PEDIDO, ESTILO_ESTADO, ETIQUETA_ESTADO } from "../../utils/estadosPedido";
import { traerTodo } from "../../services/helpers";
import * as pedidoService from "../../services/pedidoService";
import * as insumoService from "../../services/insumoService";
import * as productoService from "../../services/productoService";

const pedirDatos = () =>
  Promise.all([
    traerTodo(pedidoService.listar, { orden: "creadoEn,desc" }, 100),
    traerTodo(insumoService.listar, { orden: "nombre,asc" }, 100),
    traerTodo(productoService.listarGestion, { orden: "nombre,asc" }, 100),
  ]).then(([pedidos, insumos, productos]) => ({ pedidos, insumos, productos }));

export default function DashboardPage() {
  const [datos, setDatos] = useState({ pedidos: [], insumos: [], productos: [] });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [actualizadoEn, setActualizadoEn] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setDatos(await pedirDatos());
      setActualizadoEn(new Date());
    } catch (e) {
      setError(e);
    } finally {
      setCargando(false);
    }
  }, []);

  // Carga inicial: los setState ocurren en los callbacks de la promesa, no en el cuerpo del efecto.
  useEffect(() => {
    let vigente = true;
    pedirDatos()
      .then((res) => {
        if (!vigente) return;
        setDatos(res);
        setActualizadoEn(new Date());
      })
      .catch((e) => {
        if (vigente) setError(e);
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  const metricas = useMemo(() => {
    const { pedidos, insumos, productos } = datos;
    const deHoy = pedidos.filter((p) => esHoy(p.creadoEn));
    const activos = pedidos.filter((p) =>
      ["PENDIENTE", "EN_PREPARACION", "LISTO"].includes(p.estado),
    );
    const ventasHoy = redondear2(
      deHoy
        .filter((p) => p.estado !== "CANCELADO")
        .reduce((suma, p) => suma + Number(p.total), 0),
    );
    const entregadosHoy = deHoy.filter((p) => p.estado === "ENTREGADO").length;
    const pendientes = pedidos.filter((p) => p.estado === "PENDIENTE").length;
    const porEstado = ESTADOS_PEDIDO.map((estado) => ({
      estado,
      cantidad: pedidos.filter((p) => p.estado === estado).length,
    }));
    const bajoMinimo = insumos.filter(
      (i) => Number(i.stockActual) <= Number(i.stockMinimo),
    );
    const productosActivos = productos.filter((p) => p.activo).length;

    return {
      totalPedidos: pedidos.length,
      pedidosHoy: deHoy.length,
      activos: activos.length,
      pendientes,
      ventasHoy,
      entregadosHoy,
      porEstado,
      bajoMinimo,
      totalInsumos: insumos.length,
      productosActivos,
      totalProductos: productos.length,
    };
  }, [datos]);

  const recientes = useMemo(
    () =>
      [...datos.pedidos]
        .sort((a, b) => new Date(b.creadoEn) - new Date(a.creadoEn))
        .slice(0, 5),
    [datos.pedidos],
  );

  const kpis = [
    {
      etiqueta: "Pedidos hoy",
      valor: metricas.pedidosHoy,
      detalle: `${metricas.totalPedidos} en total`,
      icono: FiClipboard,
      color: "bg-info-bg text-info",
    },
    {
      etiqueta: "En cola",
      valor: metricas.activos,
      detalle: `${metricas.pendientes} ${metricas.pendientes === 1 ? "pendiente" : "pendientes"} de iniciar`,
      icono: FiTrendingUp,
      color: "bg-alerta-bg text-alerta",
    },
    {
      etiqueta: "Ventas de hoy",
      valor: moneda(metricas.ventasHoy),
      detalle: "Pedidos de hoy no cancelados",
      icono: FiDollarSign,
      color: "bg-exito-bg text-exito",
    },
    {
      etiqueta: "Entregados hoy",
      valor: metricas.entregadosHoy,
      detalle: "Pedidos completados hoy",
      icono: FiCheckCircle,
      color: "bg-maiz-soft text-[#7a5310]",
    },
  ];

  const inventarioOrdenado = useMemo(
    () =>
      [...metricas.bajoMinimo]
        .sort((a, b) => {
          const minimoA = Math.max(Number(a.stockMinimo), 1);
          const minimoB = Math.max(Number(b.stockMinimo), 1);
          return Number(a.stockActual) / minimoA - Number(b.stockActual) / minimoB;
        })
        .slice(0, 5),
    [metricas.bajoMinimo],
  );

  const primeraCarga = cargando && !actualizadoEn;

  return (
    <div>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta">Resumen</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-tinta sm:text-4xl">
            Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-tinta/60">
            {fechaLarga()}
            {actualizadoEn && (
              <span className="text-tinta/45"> · Actualizado {hora(actualizadoEn.toISOString())}</span>
            )}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secundario self-start sm:self-auto"
          onClick={cargar}
          disabled={cargando}
        >
          <FiRefreshCw size={16} className={cargando ? "animate-spin" : ""} aria-hidden="true" />
          Actualizar
        </button>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-peligro/25 bg-peligro-bg px-4 py-3 text-sm text-peligro"
        >
          <span className="flex items-start gap-2">
            <FiAlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
            {mensajeError(error, "No se pudieron cargar las métricas del dashboard.")}
          </span>
          <button type="button" className="btn btn-secundario btn-sm" onClick={cargar}>
            Reintentar
          </button>
        </div>
      )}

      {primeraCarga ? (
        <div aria-label="Cargando dashboard">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-2xl border border-borde bg-papel/70" />
            ))}
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="h-80 animate-pulse rounded-2xl border border-borde bg-papel/70" />
            <div className="h-80 animate-pulse rounded-2xl border border-borde bg-papel/70" />
          </div>
        </div>
      ) : !actualizadoEn && error ? null : (
        <>
          <div className="relative grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cargando && (
              <div className="absolute inset-x-0 -top-3 h-0.5 overflow-hidden rounded bg-maiz/20" aria-hidden="true">
                <span className="block h-full w-1/3 animate-pulse rounded bg-maiz" />
              </div>
            )}
            {kpis.map((kpi) => {
              const Icono = kpi.icono;
              return (
                <div key={kpi.etiqueta} className="tarjeta p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="etiqueta pt-1">{kpi.etiqueta}</p>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${kpi.color}`}>
                      <Icono size={17} aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mt-2 font-display text-3xl font-semibold leading-none tabular-nums text-tinta">
                    {kpi.valor}
                  </p>
                  <p className="mt-2 text-xs text-tinta/50">{kpi.detalle}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <section className="tarjeta p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-tinta">Pedidos por estado</h2>
                <span className="text-xs text-tinta/50">{metricas.totalPedidos} en total</span>
              </div>
              <ul className="mt-5 space-y-4">
                {metricas.porEstado.map(({ estado, cantidad }) => {
                  const porcentaje = metricas.totalPedidos
                    ? Math.round((cantidad / metricas.totalPedidos) * 100)
                    : 0;
                  return (
                    <li key={estado}>
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-tinta/80">{ETIQUETA_ESTADO[estado]}</span>
                        <span className="tabular-nums text-tinta/55">
                          {cantidad}{" "}
                          <span className="text-xs text-tinta/35">· {porcentaje}%</span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-tinta/[0.06]">
                        <div
                          className={`h-full rounded-full transition-[width] duration-500 ${ESTILO_ESTADO[estado].barra}`}
                          style={{ width: `${porcentaje}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Link
                to="/panel/pedidos"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-terracota hover:text-terracota-dark"
              >
                Atender pedidos <FiArrowRight size={15} aria-hidden="true" />
              </Link>
            </section>

            <section className="tarjeta p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-semibold text-tinta">Inventario bajo</h2>
                <Link
                  to="/panel/insumos"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-terracota hover:text-terracota-dark"
                >
                  Gestionar <FiArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>

              {inventarioOrdenado.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-borde bg-crema/50 px-4 py-7 text-center">
                  <FiCheckCircle className="mx-auto text-exito" size={26} aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-tinta">Todo en orden</p>
                  <p className="mt-0.5 text-xs text-tinta/55">
                    Ningún insumo está en o bajo su stock mínimo.
                  </p>
                </div>
              ) : (
                <ul className="mt-4 space-y-3.5">
                  {inventarioOrdenado.map((insumo) => {
                    const actual = Number(insumo.stockActual);
                    const minimo = Number(insumo.stockMinimo);
                    const porcentaje = minimo > 0 ? Math.min(100, Math.round((actual / minimo) * 100)) : 0;
                    return (
                      <li key={insumo.id}>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-sm">
                          <span className="flex items-center gap-1.5 font-medium text-tinta">
                            {insumo.nombre}
                            {actual === 0 && (
                              <span className="chip border-peligro/25 bg-peligro-bg text-peligro">Sin stock</span>
                            )}
                          </span>
                          <span className="text-xs tabular-nums text-tinta/55">
                            {numero(actual)} / {numero(minimo)} {insumo.unidadMedida}
                          </span>
                        </div>
                        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-tinta/[0.06]">
                          <div
                            className={`h-full rounded-full ${actual === 0 ? "bg-peligro" : "bg-alerta"}`}
                            style={{ width: `${Math.max(porcentaje, 3)}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}

              <p className="mt-4 text-xs text-tinta/45">
                Catálogo: {metricas.productosActivos} de {metricas.totalProductos} productos activos ·
                Inventario: {metricas.totalInsumos} insumos registrados.
              </p>
            </section>
          </div>

          <section className="tarjeta mt-5 p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold text-tinta">Últimos pedidos</h2>
              <Link
                to="/panel/pedidos"
                className="inline-flex items-center gap-1 text-xs font-semibold text-terracota hover:text-terracota-dark"
              >
                Ver todos <FiArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>

            {recientes.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-borde bg-crema/50 px-4 py-6 text-center text-sm text-tinta/55">
                Todavía no hay pedidos registrados.
              </p>
            ) : (
              <ul className="mt-2 divide-y divide-borde">
                {recientes.map((pedido) => (
                  <li key={pedido.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3">
                    <span className="font-display text-lg font-semibold tabular-nums text-tinta">
                      #{pedido.id}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-tinta/80">
                      {pedido.clienteNombre}
                    </span>
                    <BadgeEstado estado={pedido.estado} />
                    <span className="w-20 text-right text-sm font-semibold tabular-nums text-tinta">
                      {moneda(pedido.total)}
                    </span>
                    <span className="w-full text-xs text-tinta/45 sm:w-40 sm:text-right">
                      {fechaHora(pedido.creadoEn)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
