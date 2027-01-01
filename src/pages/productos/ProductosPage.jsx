import { useState } from "react";
import {
  FiAlertCircle,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiImage,
  FiInbox,
  FiLoader,
  FiPlus,
  FiSearch,
} from "react-icons/fi";
import ChipActivo from "../../components/ui/ChipActivo";
import EstadoVacio from "../../components/ui/EstadoVacio";
import Paginacion from "../../components/ui/Paginacion";
import ProductoFormDialog from "../../components/productos/ProductoFormDialog";
import { useToast } from "../../components/ui/useToast";
import { useListaPaginada } from "../../utils/useListaPaginada";
import { mensajeError, moneda, numero } from "../../utils/formato";
import { confirmar } from "../../utils/alertas";
import * as productoService from "../../services/productoService";

const ORDENES = [
  { valor: "nombre,asc", etiqueta: "Nombre (A–Z)" },
  { valor: "nombre,desc", etiqueta: "Nombre (Z–A)" },
  { valor: "precio,asc", etiqueta: "Precio: menor primero" },
  { valor: "precio,desc", etiqueta: "Precio: mayor primero" },
];

const OPCIONES_ACTIVO = [
  { valor: "", etiqueta: "Todos" },
  { valor: "true", etiqueta: "Activos" },
  { valor: "false", etiqueta: "Inactivos" },
];

export default function ProductosPage() {
  const toast = useToast();
  const lista = useListaPaginada(productoService.listarGestion, { activo: "" }, { tamano: 10, orden: "nombre,asc" });
  const { recargar } = lista;

  const [formAbierto, setFormAbierto] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [ocupadoId, setOcupadoId] = useState(null);

  const abrirNuevo = () => {
    setProductoEditar(null);
    setFormAbierto(true);
  };

  const abrirEditar = (producto) => {
    setProductoEditar(producto);
    setFormAbierto(true);
  };

  const alGuardar = (titulo) => {
    setFormAbierto(false);
    setProductoEditar(null);
    toast.exito(titulo, "El catálogo se actualizó correctamente.");
    recargar();
  };

  const alternarActivo = async (producto) => {
    if (producto.activo) {
      const confirmado = await confirmar({
        titulo: `¿Desactivar "${producto.nombre}"?`,
        texto:
          "Dejará de aparecer en el catálogo público y no se podrá pedir. Los pedidos existentes no cambian.",
        boton: "Sí, desactivar",
        peligro: true,
      });
      if (!confirmado) return;
    }

    setOcupadoId(producto.id);
    try {
      const actualizado = await productoService.cambiarActivo(producto.id, !producto.activo);
      toast.exito(
        actualizado.activo ? "Producto activado" : "Producto desactivado",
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
          <p className="etiqueta">Catálogo</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-tinta sm:text-4xl">
            Productos
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-tinta/60">
            Pupusas del catálogo con su precio y receta. Los productos inactivos no se muestran
            al público ni se pueden pedir.
          </p>
        </div>
        <button type="button" className="btn btn-primario self-start sm:self-auto" onClick={abrirNuevo}>
          <FiPlus size={17} aria-hidden="true" /> Nuevo producto
        </button>
      </header>

      <div className="tarjeta mb-6 flex flex-col gap-3 p-4 sm:p-5 lg:flex-row lg:items-center">
        <label className="relative block flex-1">
          <span className="sr-only">Buscar productos por nombre o descripción</span>
          <FiSearch
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-tinta/35"
            size={17}
            aria-hidden="true"
          />
          <input
            type="search"
            className="campo pl-10"
            placeholder="Buscar producto…"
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
            <span className="sr-only">Ordenar productos</span>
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
            {mensajeError(lista.error, "No se pudieron cargar los productos.")}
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
          <div className="h-80 animate-pulse rounded-2xl border border-borde bg-papel/70" aria-label="Cargando productos" />
        ) : filas.length === 0 && !lista.error ? (
          <div className="tarjeta fondo-papel">
            <EstadoVacio
              icono={FiInbox}
              titulo={hayFiltros ? "Sin resultados" : "Aún no hay productos"}
              descripcion={
                hayFiltros
                  ? "Ningún producto coincide con la búsqueda o el estado seleccionado."
                  : "Crea el primer producto y define su receta para que aparezca en el catálogo."
              }
            >
              {hayFiltros ? (
                <button type="button" className="btn btn-secundario" onClick={lista.limpiarFiltros}>
                  Limpiar filtros
                </button>
              ) : (
                <button type="button" className="btn btn-primario" onClick={abrirNuevo}>
                  <FiPlus size={16} aria-hidden="true" /> Nuevo producto
                </button>
              )}
            </EstadoVacio>
          </div>
        ) : (
          <>
            {/* Tarjetas en móvil/tablet: la tabla ancha no cabe sin scroll horizontal */}
            <ul className="grid gap-3 md:grid-cols-2 xl:hidden">
              {filas.map((producto) => {
                const ocupado = ocupadoId === producto.id;
                const receta = producto.insumos || [];
                return (
                  <li key={producto.id} className="tarjeta flex flex-col p-4">
                    <div className="flex items-start gap-3">
                      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl border border-borde bg-crema">
                        {producto.imagenUrl ? (
                          <img
                            src={producto.imagenUrl}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <FiImage className="text-tinta/25" size={20} aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-semibold leading-snug text-tinta">{producto.nombre}</p>
                          <ChipActivo activo={producto.activo} />
                        </div>
                        {producto.descripcion && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-tinta/55">
                            {producto.descripcion}
                          </p>
                        )}
                        <p className="mt-2 font-display text-lg font-bold tabular-nums text-tinta">
                          {moneda(producto.precio)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-tinta/45">
                        Receta
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {receta.length === 0 ? (
                          <span className="text-xs text-tinta/45">Sin insumos</span>
                        ) : (
                          receta.map((item) => (
                            <span
                              key={item.insumoId}
                              className="chip border-borde bg-crema/70 font-medium text-tinta/65"
                            >
                              {item.insumoNombre} {numero(item.cantidad)} {item.unidadMedida}
                            </span>
                          ))
                        )}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        className="btn btn-secundario w-full"
                        onClick={() => abrirEditar(producto)}
                      >
                        <FiEdit2 size={15} aria-hidden="true" /> Editar
                      </button>
                      <button
                        type="button"
                        className={`btn w-full ${producto.activo ? "btn-peligro" : "btn-verde"}`}
                        disabled={ocupado}
                        onClick={() => alternarActivo(producto)}
                      >
                        {ocupado ? (
                          <FiLoader className="animate-spin" size={15} aria-hidden="true" />
                        ) : producto.activo ? (
                          <FiEyeOff size={15} aria-hidden="true" />
                        ) : (
                          <FiEye size={15} aria-hidden="true" />
                        )}
                        {producto.activo ? "Desactivar" : "Activar"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Tabla en pantallas grandes */}
            <div className="tarjeta hidden overflow-hidden xl:block">
              <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-borde bg-tinta/[0.055] text-[11px] uppercase tracking-[0.12em] text-tinta/70">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-extrabold sm:px-5">Producto</th>
                    <th scope="col" className="px-4 py-3 font-extrabold">Precio</th>
                    <th scope="col" className="px-4 py-3 font-extrabold">Receta</th>
                    <th scope="col" className="px-4 py-3 font-extrabold">Estado</th>
                    <th scope="col" className="px-4 py-3 text-right font-extrabold sm:px-5">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {filas.map((producto) => {
                    const ocupado = ocupadoId === producto.id;
                    const receta = producto.insumos || [];
                    return (
                      <tr key={producto.id} className="transition hover:bg-crema/40">
                        <td className="max-w-[320px] px-4 py-3.5 sm:px-5">
                          <div className="flex items-center gap-3">
                            <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-borde bg-crema">
                              {producto.imagenUrl ? (
                                <img
                                  src={producto.imagenUrl}
                                  alt=""
                                  className="h-full w-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <FiImage className="text-tinta/25" size={18} aria-hidden="true" />
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-tinta">{producto.nombre}</p>
                              {producto.descripcion && (
                                <p className="mt-0.5 line-clamp-1 text-xs text-tinta/50">
                                  {producto.descripcion}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-semibold tabular-nums text-tinta">
                          {moneda(producto.precio)}
                        </td>
                        <td className="max-w-[320px] px-4 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {receta.slice(0, 3).map((item) => (
                              <span
                                key={item.insumoId}
                                className="chip border-borde bg-crema/70 font-medium text-tinta/65"
                              >
                                {item.insumoNombre} {numero(item.cantidad)} {item.unidadMedida}
                              </span>
                            ))}
                            {receta.length > 3 && (
                              <span className="chip border-borde bg-papel text-tinta/50">
                                +{receta.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <ChipActivo activo={producto.activo} />
                        </td>
                        <td className="px-4 py-3.5 sm:px-5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              className="btn btn-fantasma btn-sm"
                              onClick={() => abrirEditar(producto)}
                            >
                              <FiEdit2 size={14} aria-hidden="true" /> Editar
                            </button>
                            <button
                              type="button"
                              className="btn btn-fantasma btn-sm"
                              disabled={ocupado}
                              onClick={() => alternarActivo(producto)}
                            >
                              {ocupado ? (
                                <FiLoader className="animate-spin" size={14} aria-hidden="true" />
                              ) : producto.activo ? (
                                <FiEyeOff size={14} aria-hidden="true" />
                              ) : (
                                <FiEye size={14} aria-hidden="true" />
                              )}
                              {producto.activo ? "Desactivar" : "Activar"}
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
          </>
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
            singular="producto"
            plural="productos"
          />
        </div>
      )}

      {formAbierto && (
        <ProductoFormDialog
          key={productoEditar?.id ?? "nuevo"}
          producto={productoEditar}
          onCerrar={() => {
            setFormAbierto(false);
            setProductoEditar(null);
          }}
          onGuardado={alGuardar}
        />
      )}
    </div>
  );
}
