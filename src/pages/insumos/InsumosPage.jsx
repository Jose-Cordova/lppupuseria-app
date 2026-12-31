import { useState } from "react";
import {
  FiAlertCircle,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiInbox,
  FiLoader,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import EstadoVacio from "../../components/ui/EstadoVacio";
import Paginacion from "../../components/ui/Paginacion";
import InsumoFormDialog from "../../components/insumos/InsumoFormDialog";
import { useToast } from "../../components/ui/useToast";
import { useListaPaginada } from "../../utils/useListaPaginada";
import { mensajeError, moneda, numero } from "../../utils/formato";
import { confirmar } from "../../utils/alertas";
import * as insumoService from "../../services/insumoService";

const ORDENES = [
  { valor: "nombre,asc", etiqueta: "Nombre (A–Z)" },
  { valor: "nombre,desc", etiqueta: "Nombre (Z–A)" },
  { valor: "stockActual,asc", etiqueta: "Stock actual: menor primero" },
  { valor: "stockActual,desc", etiqueta: "Stock actual: mayor primero" },
  { valor: "precioExtra,desc", etiqueta: "Precio extra: mayor primero" },
  { valor: "actualizadoEn,desc", etiqueta: "Actualizados recientemente" },
];

const OPCIONES_ACTIVO = [
  { valor: "", etiqueta: "Todos" },
  { valor: "true", etiqueta: "Activos" },
  { valor: "false", etiqueta: "Inactivos" },
];

export default function InsumosPage() {
  const toast = useToast();
  const lista = useListaPaginada(insumoService.listar, { activo: "" }, { tamano: 10, orden: "nombre,asc" });
  const { recargar } = lista;

  const [formAbierto, setFormAbierto] = useState(false);
  const [insumoEditar, setInsumoEditar] = useState(null);
  const [ocupadoId, setOcupadoId] = useState(null);

  const abrirNuevo = () => {
    setInsumoEditar(null);
    setFormAbierto(true);
  };

  const abrirEditar = (insumo) => {
    setInsumoEditar(insumo);
    setFormAbierto(true);
  };

  const alGuardar = (titulo) => {
    setFormAbierto(false);
    setInsumoEditar(null);
    toast.exito(titulo, "El inventario se actualizó correctamente.");
    recargar();
  };

  const alternarActivo = async (insumo) => {
    if (insumo.activo) {
      const confirmado = await confirmar({
        titulo: `¿Desactivar "${insumo.nombre}"?`,
        texto:
          "Dejará de ofrecerse como extra en pedidos nuevos. Su stock y las recetas que lo usan se conservan.",
        boton: "Sí, desactivar",
        peligro: true,
      });
      if (!confirmado) return;
    }

    setOcupadoId(insumo.id);
    try {
      const actualizado = await insumoService.cambiarActivo(insumo.id, !insumo.activo);
      toast.exito(
        actualizado.activo ? "Insumo activado" : "Insumo desactivado",
        actualizado.nombre,
      );
      recargar();
    } catch (error) {
      toast.error("No se pudo cambiar el estado", mensajeError(error));
    } finally {
      setOcupadoId(null);
    }
  };

  const hayFiltros = Boolean(lista.filtros.activo || lista.textoBuscar.trim());
  const filas = lista.filas;

  return (
    <div>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="etiqueta">Inventario</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-tinta sm:text-4xl">
            Insumos
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-tinta/60">
            Stock, mínimos y precio extra de cada insumo. Los pedidos descuentan el stock al
            confirmarse y lo devuelven si se cancelan.
          </p>
        </div>
        <button type="button" className="btn btn-primario self-start sm:self-auto" onClick={abrirNuevo}>
          <FiPlus size={17} aria-hidden="true" /> Nuevo insumo
        </button>
      </header>

      <div className="tarjeta mb-6 flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center">
        <label className="relative block flex-1">
          <span className="sr-only">Buscar insumos por nombre</span>
          <FiSearch
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/35"
            size={17}
            aria-hidden="true"
          />
          <input
            type="search"
            className="campo pl-10"
            placeholder="Buscar insumo…"
            value={lista.textoBuscar}
            onChange={(e) => lista.setBuscar(e.target.value)}
          />
        </label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="block sm:w-40">
            <span className="sr-only">Filtrar por estado</span>
            <select
              className="campo"
              value={lista.filtros.activo}
              onChange={(e) => lista.setFiltro("activo", e.target.value)}
            >
              {OPCIONES_ACTIVO.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.etiqueta}
                </option>
              ))}
            </select>
          </label>
          <label className="block sm:w-64">
            <span className="sr-only">Ordenar insumos</span>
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
      </div>

      {lista.error && (
        <div
          role="alert"
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-peligro/25 bg-peligro-bg px-4 py-3 text-sm text-peligro"
        >
          <span className="flex items-start gap-2">
            <FiAlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
            {mensajeError(lista.error, "No se pudieron cargar los insumos.")}
          </span>
          <button type="button" className="btn btn-secundario btn-sm" onClick={recargar}>
            Reintentar
          </button>
        </div>
      )}

      <div className="relative">
        {lista.cargando && filas.length > 0 && (
          <div className="absolute inset-x-0 -top-3 h-0.5 overflow-hidden rounded bg-maiz/20" aria-hidden="true">
            <span className="block h-full w-1/3 animate-pulse rounded bg-maiz" />
          </div>
        )}

        {lista.cargando && filas.length === 0 && !lista.error ? (
          <div className="h-80 animate-pulse rounded-2xl border border-borde bg-papel/70" aria-label="Cargando insumos" />
        ) : filas.length === 0 && !lista.error ? (
          <div className="tarjeta fondo-papel">
            <EstadoVacio
              icono={FiInbox}
              titulo={hayFiltros ? "Sin resultados" : "Aún no hay insumos"}
              descripcion={
                hayFiltros
                  ? "Ningún insumo coincide con la búsqueda o el estado seleccionado."
                  : "Registra el primer insumo para empezar a armar recetas y controlar el inventario."
              }
            >
              {hayFiltros ? (
                <button type="button" className="btn btn-secundario" onClick={lista.limpiarFiltros}>
                  Limpiar filtros
                </button>
              ) : (
                <button type="button" className="btn btn-primario" onClick={abrirNuevo}>
                  <FiPlus size={16} aria-hidden="true" /> Nuevo insumo
                </button>
              )}
            </EstadoVacio>
          </div>
        ) : (
          <div className="tarjeta overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] text-left text-sm">
                <thead className="border-b border-borde bg-crema/70 text-[11px] uppercase tracking-[0.12em] text-tinta/50">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold sm:px-5">Insumo</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Stock actual</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Stock mínimo</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Precio extra</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                    <th scope="col" className="px-4 py-3 text-right font-semibold sm:px-5">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {filas.map((insumo) => {
                    const bajoMinimo = Number(insumo.stockActual) <= Number(insumo.stockMinimo);
                    const ocupado = ocupadoId === insumo.id;
                    return (
                      <tr key={insumo.id} className="transition hover:bg-crema/40">
                        <td className="px-4 py-3.5 sm:px-5">
                          <p className="font-semibold text-tinta">{insumo.nombre}</p>
                          <p className="mt-0.5 text-xs text-tinta/50">Se mide en {insumo.unidadMedida}</p>
                        </td>
                        <td className="px-4 py-3.5">
                          <p className="font-semibold tabular-nums text-tinta">
                            {numero(insumo.stockActual)}{" "}
                            <span className="text-xs font-normal text-tinta/50">{insumo.unidadMedida}</span>
                          </p>
                          {bajoMinimo && (
                            <span className="chip mt-1 border-alerta/25 bg-alerta-bg text-alerta">
                              Bajo mínimo
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-tinta/70">
                          {numero(insumo.stockMinimo)} {insumo.unidadMedida}
                        </td>
                        <td className="px-4 py-3.5 tabular-nums text-tinta/70">
                          {moneda(insumo.precioExtra)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`chip ${
                              insumo.activo
                                ? "border-exito/25 bg-exito-bg text-exito"
                                : "border-borde-fuerte bg-tinta/[0.06] text-tinta/55"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${insumo.activo ? "bg-exito" : "bg-tinta/35"}`}
                              aria-hidden="true"
                            />
                            {insumo.activo ? "Activo" : "Inactivo"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 sm:px-5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              className="btn btn-fantasma btn-sm"
                              onClick={() => abrirEditar(insumo)}
                            >
                              <FiEdit2 size={14} aria-hidden="true" /> Editar
                            </button>
                            <button
                              type="button"
                              className="btn btn-fantasma btn-sm"
                              disabled={ocupado}
                              onClick={() => alternarActivo(insumo)}
                            >
                              {ocupado ? (
                                <FiLoader className="animate-spin" size={14} aria-hidden="true" />
                              ) : insumo.activo ? (
                                <FiEyeOff size={14} aria-hidden="true" />
                              ) : (
                                <FiEye size={14} aria-hidden="true" />
                              )}
                              {insumo.activo ? "Desactivar" : "Activar"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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
            singular="insumo"
            plural="insumos"
          />
        </div>
      )}

      {formAbierto && (
        <InsumoFormDialog
          key={insumoEditar?.id ?? "nuevo"}
          insumo={insumoEditar}
          onCerrar={() => {
            setFormAbierto(false);
            setInsumoEditar(null);
          }}
          onGuardado={alGuardar}
        />
      )}
    </div>
  );
}
