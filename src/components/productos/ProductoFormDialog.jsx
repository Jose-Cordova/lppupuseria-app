import { useEffect, useMemo, useState } from "react";
// useEffect se usa solo para la carga asíncrona de insumos (setState en callbacks).
import { FiAlertCircle, FiImage, FiLoader, FiPlus, FiSave, FiTrash2 } from "react-icons/fi";
import Modal from "../ui/Modal";
import Campo from "../ui/Campo";
import { erroresDeApi, repartirErrores } from "../../utils/erroresCampos";
import { mensajeError } from "../../utils/formato";
import { aNumero, validarDecimal } from "../../utils/validaciones";
import { traerTodo } from "../../services/helpers";
import * as productoService from "../../services/productoService";
import * as insumoService from "../../services/insumoService";

const FILA_VACIA = { insumoId: "", cantidad: "1" };

const MAX_IMAGEN_BYTES = 5 * 1024 * 1024;
const EXTENSIONES_IMAGEN = ["jpg", "jpeg", "png", "webp", "gif", "avif"];

const FORM_VACIO = {
  nombre: "",
  descripcion: "",
  precio: "",
  insumos: [{ ...FILA_VACIA }],
};

const CAMPOS_VACIOS = {
  nombre: "",
  descripcion: "",
  precio: "",
  imagen: "",
  insumos: "",
};

const ERRORES_VACIOS = { campos: {}, filasIns: [], general: "" };

const formInicial = (producto) => {
  if (!producto) return { ...FORM_VACIO, insumos: [{ ...FILA_VACIA }] };
  const filas = (producto.insumos || []).map((item) => ({
    insumoId: String(item.insumoId),
    cantidad: String(item.cantidad),
  }));
  return {
    nombre: producto.nombre ?? "",
    descripcion: producto.descripcion ?? "",
    precio: String(producto.precio ?? ""),
    insumos: filas.length ? filas : [{ ...FILA_VACIA }],
  };
};

// El padre lo monta solo cuando está abierto y con key por producto: el estado nace limpio.
export default function ProductoFormDialog({ producto, onCerrar, onGuardado }) {
  const [form, setForm] = useState(() => formInicial(producto));
  const [errores, setErrores] = useState(ERRORES_VACIOS);
  const [enviando, setEnviando] = useState(false);
  // Imagen: archivo nuevo elegido, vista previa (URL existente o blob local) y si se quita la actual.
  const [imagen, setImagen] = useState(() => ({
    archivo: null,
    preview: producto?.imagenUrl ?? null,
    quitar: false,
  }));

  const [insumos, setInsumos] = useState([]);
  const [cargandoInsumos, setCargandoInsumos] = useState(true);
  const [errorInsumos, setErrorInsumos] = useState("");

  const esEdicion = Boolean(producto);

  // Carga de insumos para el selector de la receta (incluye inactivos para poder editarlos).
  useEffect(() => {
    let vigente = true;
    traerTodo(insumoService.listar, { orden: "nombre,asc" }, 100)
      .then((res) => {
        if (vigente) setInsumos(res);
      })
      .catch((e) => {
        if (vigente) setErrorInsumos(mensajeError(e, "No se pudieron cargar los insumos."));
      })
      .finally(() => {
        if (vigente) setCargandoInsumos(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  // Libera la URL temporal de la vista previa al reemplazarla o cerrar el diálogo.
  useEffect(
    () => () => {
      if (imagen.preview?.startsWith("blob:")) URL.revokeObjectURL(imagen.preview);
    },
    [imagen.preview],
  );

  const opciones = useMemo(() => {
    const lista = [...insumos];
    const conocidos = new Set(lista.map((i) => String(i.id)));
    (producto?.insumos || []).forEach((item) => {
      if (!conocidos.has(String(item.insumoId))) {
        lista.push({
          id: item.insumoId,
          nombre: item.insumoNombre,
          unidadMedida: item.unidadMedida,
          activo: true,
        });
      }
    });
    return lista;
  }, [insumos, producto]);

  const unidadDe = (insumoId) =>
    opciones.find((opcion) => String(opcion.id) === String(insumoId))?.unidadMedida || "";

  const cambiar = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => ({
      ...prev,
      campos: { ...prev.campos, [campo]: "" },
    }));
  };

  const elegirImagen = (evento) => {
    const input = evento.target;
    const archivo = input.files?.[0];
    input.value = "";
    if (!archivo) return;

    const extension = archivo.name.includes(".")
      ? archivo.name.split(".").pop().toLowerCase()
      : "";
    let error = "";
    if (!archivo.type.startsWith("image/") || !EXTENSIONES_IMAGEN.includes(extension)) {
      error = "Formato de imagen no permitido. Usa JPG, PNG, WEBP, GIF o AVIF.";
    } else if (archivo.size > MAX_IMAGEN_BYTES) {
      error = "La imagen supera el tamaño máximo de 5 MB.";
    }

    if (error) {
      setErrores((prev) => ({ ...prev, campos: { ...prev.campos, imagen: error } }));
      return;
    }
    setImagen((prev) => {
      if (prev.preview?.startsWith("blob:")) URL.revokeObjectURL(prev.preview);
      return { archivo, preview: URL.createObjectURL(archivo), quitar: false };
    });
    setErrores((prev) => ({ ...prev, campos: { ...prev.campos, imagen: "" } }));
  };

  const quitarImagen = () => {
    setImagen((prev) => {
      if (prev.preview?.startsWith("blob:")) URL.revokeObjectURL(prev.preview);
      return { archivo: null, preview: null, quitar: Boolean(producto?.imagenUrl) };
    });
    setErrores((prev) => ({ ...prev, campos: { ...prev.campos, imagen: "" } }));
  };

  const cambiarFila = (indice, campo, valor) => {
    setForm((prev) => ({
      ...prev,
      insumos: prev.insumos.map((fila, i) => (i === indice ? { ...fila, [campo]: valor } : fila)),
    }));
    setErrores((prev) => ({
      ...prev,
      campos: { ...prev.campos, insumos: "" },
      filasIns: prev.filasIns.map((fila, i) =>
        i === indice ? { ...fila, [campo]: "" } : fila,
      ),
    }));
  };

  const agregarFila = () => {
    setForm((prev) => ({ ...prev, insumos: [...prev.insumos, { ...FILA_VACIA }] }));
    setErrores((prev) => ({ ...prev, campos: { ...prev.campos, insumos: "" } }));
  };

  const quitarFila = (indice) => {
    setForm((prev) => ({ ...prev, insumos: prev.insumos.filter((_, i) => i !== indice) }));
    setErrores((prev) => ({
      ...prev,
      filasIns: prev.filasIns.filter((_, i) => i !== indice),
    }));
  };

  const validar = () => {
    const campos = {};
    const filasIns = form.insumos.map(() => ({}));

    const nombre = form.nombre.trim();
    if (!nombre) campos.nombre = "El nombre es obligatorio.";
    else if (nombre.length > 100) campos.nombre = "El nombre no debe superar 100 caracteres.";

    if (form.descripcion.trim().length > 255) {
      campos.descripcion = "La descripción no debe superar 255 caracteres.";
    }
    validarDecimal(form.precio, {
      etiqueta: "El precio",
      campo: "precio",
      errores: campos,
      maxDecimales: 2,
      maxEnteros: 8,
    });

    if (form.insumos.length === 0) {
      campos.insumos = "La receta debe incluir al menos un insumo.";
    }

    const vistos = new Map();
    form.insumos.forEach((fila, i) => {
      if (!fila.insumoId) {
        filasIns[i].insumoId = "Elige un insumo.";
      } else if (vistos.has(fila.insumoId)) {
        filasIns[i].insumoId = "No puedes repetir el insumo en la receta.";
      } else {
        vistos.set(fila.insumoId, i);
      }
      validarDecimal(fila.cantidad, {
        etiqueta: "La cantidad",
        campo: "cantidad",
        errores: filasIns[i],
        maxDecimales: 3,
        maxEnteros: 7,
        permitirCero: false,
      });
    });

    return { campos, filasIns };
  };

  const cerrar = () => {
    if (!enviando) onCerrar();
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    if (enviando) return;

    const { campos, filasIns } = validar();
    const hayErrores =
      Object.values(campos).some(Boolean) ||
      filasIns.some((fila) => Object.values(fila).some(Boolean));
    if (hayErrores) {
      setErrores({ campos, filasIns, general: "" });
      return;
    }

    const body = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      precio: aNumero(form.precio),
      insumos: form.insumos.map((fila) => ({
        insumoId: Number(fila.insumoId),
        cantidad: aNumero(fila.cantidad),
      })),
      quitarImagen: esEdicion && imagen.quitar,
    };

    setEnviando(true);
    setErrores(ERRORES_VACIOS);
    try {
      if (esEdicion) {
        await productoService.actualizar(producto.id, body, imagen.archivo);
      } else {
        await productoService.crear(body, imagen.archivo);
      }
      onGuardado(esEdicion ? "Producto actualizado" : "Producto creado");
    } catch (error) {
      const apiErrors = erroresDeApi(error);
      if (apiErrors) {
        const rep = repartirErrores(apiErrors, CAMPOS_VACIOS, { insumos: form.insumos.length });
        setErrores({
          campos: rep.campos,
          filasIns: rep.filas.insumos,
          general: "Revisa los campos marcados.",
        });
      } else {
        setErrores({
          campos: {},
          filasIns: [],
          general: mensajeError(error, "No se pudo guardar el producto."),
        });
      }
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal
      abierto
      onCerrar={cerrar}
      titulo={esEdicion ? "Editar producto" : "Nuevo producto"}
      descripcion={
        esEdicion
          ? producto?.nombre
          : "Define el precio y la receta: los insumos que consume cada pupusa."
      }
      ancho="lg"
      pie={
        <div className="flex w-full justify-end gap-2">
          <button type="button" className="btn btn-secundario" onClick={cerrar} disabled={enviando}>
            Cancelar
          </button>
          <button type="submit" form="form-producto" className="btn btn-primario" disabled={enviando}>
            {enviando ? (
              <FiLoader className="animate-spin" size={16} aria-hidden="true" />
            ) : (
              <FiSave size={16} aria-hidden="true" />
            )}
            {esEdicion ? "Guardar cambios" : "Crear producto"}
          </button>
        </div>
      }
    >
      <form id="form-producto" onSubmit={enviar} noValidate className="space-y-4">
        {errores.general && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-peligro/25 bg-peligro-bg px-3.5 py-3 text-sm text-peligro"
          >
            <FiAlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
            <span>{errores.general}</span>
          </div>
        )}

        <Campo etiqueta="Nombre" htmlFor="producto-nombre" error={errores.campos.nombre} requerido>
          <input
            id="producto-nombre"
            className="campo"
            value={form.nombre}
            maxLength={100}
            placeholder="Ej.: Pupusa de queso"
            aria-invalid={Boolean(errores.campos.nombre)}
            aria-describedby={errores.campos.nombre ? "producto-nombre-error" : undefined}
            onChange={(e) => cambiar("nombre", e.target.value)}
            disabled={enviando}
          />
        </Campo>

        <Campo etiqueta="Descripción" htmlFor="producto-descripcion" error={errores.campos.descripcion}>
          <textarea
            id="producto-descripcion"
            className="campo min-h-[70px] resize-y"
            rows={2}
            value={form.descripcion}
            maxLength={255}
            placeholder="Se muestra en el catálogo público."
            aria-invalid={Boolean(errores.campos.descripcion)}
            aria-describedby={errores.campos.descripcion ? "producto-descripcion-error" : undefined}
            onChange={(e) => cambiar("descripcion", e.target.value)}
            disabled={enviando}
          />
        </Campo>

        <div className="grid gap-4 sm:grid-cols-[10rem_1fr]">
          <Campo etiqueta="Precio" htmlFor="producto-precio" error={errores.campos.precio} requerido>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-tinta/40">
                $
              </span>
              <input
                id="producto-precio"
                className="campo pl-7 tabular-nums"
                inputMode="decimal"
                value={form.precio}
                placeholder="0.00"
                aria-invalid={Boolean(errores.campos.precio)}
                aria-describedby={errores.campos.precio ? "producto-precio-error" : undefined}
                onChange={(e) => cambiar("precio", e.target.value)}
                disabled={enviando}
              />
            </div>
          </Campo>
        </div>

        <div className="rounded-2xl border border-borde bg-crema/50 p-4">
          <p className="etiqueta">Imagen de la pupusa (opcional)</p>
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="relative grid h-28 w-28 shrink-0 place-items-center overflow-hidden rounded-2xl border border-borde bg-papel">
              {imagen.preview ? (
                <img
                  src={imagen.preview}
                  alt="Vista previa de la pupusa"
                  className="h-full w-full object-cover"
                />
              ) : (
                <FiImage className="text-tinta/25" size={30} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <Campo etiqueta="Elegir imagen" htmlFor="producto-imagen" error={errores.campos.imagen}>
                <input
                  id="producto-imagen"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="campo cursor-pointer file:mr-3 file:rounded-lg file:border-0 file:bg-maiz/35 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-tinta hover:file:bg-maiz/55"
                  aria-invalid={Boolean(errores.campos.imagen)}
                  aria-describedby={
                    errores.campos.imagen
                      ? "producto-imagen-error"
                      : "producto-imagen-ayuda"
                  }
                  onChange={elegirImagen}
                  disabled={enviando}
                />
              </Campo>
              <p id="producto-imagen-ayuda" className="text-xs text-tinta/50">
                JPG, PNG, WEBP, GIF o AVIF. Máximo 5 MB. Si no eliges una, se usa la ilustración.
              </p>
              {imagen.preview && (
                <button
                  type="button"
                  className="btn btn-peligro btn-sm"
                  onClick={quitarImagen}
                  disabled={enviando}
                >
                  <FiTrash2 size={14} aria-hidden="true" /> Quitar imagen
                </button>
              )}
            </div>
          </div>
        </div>

        <section aria-labelledby="titulo-receta-form" className="rounded-2xl border border-borde bg-crema/50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 id="titulo-receta-form" className="font-display text-lg font-semibold text-tinta">
                Receta
              </h3>
              <p className="text-xs text-tinta/50">Cantidad de cada insumo por pupusa.</p>
            </div>
            <button
              type="button"
              className="btn btn-secundario btn-sm"
              onClick={agregarFila}
              disabled={enviando || cargandoInsumos}
            >
              <FiPlus size={14} aria-hidden="true" /> Agregar insumo
            </button>
          </div>

          {errorInsumos && (
            <p role="alert" className="mt-3 rounded-xl border border-peligro/25 bg-peligro-bg px-3 py-2 text-xs text-peligro">
              {errorInsumos}
            </p>
          )}
          {errores.campos.insumos && (
            <p role="alert" className="mt-3 text-xs font-medium text-peligro">
              {errores.campos.insumos}
            </p>
          )}

          <div className="mt-3 space-y-2.5">
            {form.insumos.map((fila, indice) => {
              const errorFila = errores.filasIns[indice] || {};
              const unidad = unidadDe(fila.insumoId);
              return (
                <div key={indice}>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      className="campo min-w-0 flex-1 basis-[10rem]"
                      value={fila.insumoId}
                      onChange={(e) => cambiarFila(indice, "insumoId", e.target.value)}
                      aria-label={`Insumo de la fila ${indice + 1}`}
                      aria-invalid={Boolean(errorFila.insumoId)}
                      aria-describedby={errorFila.insumoId ? `receta-${indice}-insumo-error` : undefined}
                      disabled={enviando || cargandoInsumos}
                    >
                      <option value="">
                        {cargandoInsumos ? "Cargando insumos…" : "Elige un insumo…"}
                      </option>
                      {opciones.map((opcion) => (
                        <option key={opcion.id} value={String(opcion.id)}>
                          {opcion.nombre} ({opcion.unidadMedida}){opcion.activo === false ? " · inactivo" : ""}
                        </option>
                      ))}
                    </select>
                    <div className="relative w-28 shrink-0">
                      <input
                        className="campo pr-10 text-right tabular-nums"
                        inputMode="decimal"
                        placeholder="Cantidad"
                        value={fila.cantidad}
                        onChange={(e) => cambiarFila(indice, "cantidad", e.target.value)}
                        aria-label={`Cantidad del insumo de la fila ${indice + 1}`}
                        aria-invalid={Boolean(errorFila.cantidad)}
                        aria-describedby={errorFila.cantidad ? `receta-${indice}-cantidad-error` : undefined}
                        disabled={enviando}
                      />
                      {unidad && (
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-tinta/40">
                          {unidad}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn-icono text-tinta/45 hover:text-peligro"
                      onClick={() => quitarFila(indice)}
                      disabled={enviando || form.insumos.length <= 1}
                      aria-label={`Quitar insumo de la fila ${indice + 1}`}
                      title="Quitar fila"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                  {(errorFila.insumoId || errorFila.cantidad) && (
                    <p
                      role="alert"
                      className="mt-1 text-xs font-medium text-peligro"
                      id={errorFila.insumoId ? `receta-${indice}-insumo-error` : `receta-${indice}-cantidad-error`}
                    >
                      {[errorFila.insumoId, errorFila.cantidad].filter(Boolean).join(" ")}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </form>
    </Modal>
  );
}
