import { useState } from "react";
import { FiAlertCircle, FiLoader, FiSave } from "react-icons/fi";
import Modal from "../ui/Modal";
import Campo from "../ui/Campo";
import { erroresDeApi, repartirErrores } from "../../utils/erroresCampos";
import { mensajeError } from "../../utils/formato";
import { aNumero, validarDecimal } from "../../utils/validaciones";
import * as insumoService from "../../services/insumoService";

const FORM_VACIO = {
  nombre: "",
  unidadMedida: "oz",
  stockActual: "0",
  stockMinimo: "0",
  precioExtra: "0",
};

const ERRORES_VACIOS = { campos: {}, general: "" };

const CAMPOS_VACIOS = {
  nombre: "",
  unidadMedida: "",
  stockActual: "",
  stockMinimo: "",
  precioExtra: "",
};

const formInicial = (insumo) =>
  insumo
    ? {
        nombre: insumo.nombre ?? "",
        unidadMedida: insumo.unidadMedida ?? "",
        stockActual: String(insumo.stockActual ?? "0"),
        stockMinimo: String(insumo.stockMinimo ?? "0"),
        precioExtra: String(insumo.precioExtra ?? "0"),
      }
    : { ...FORM_VACIO };

// El padre lo monta solo cuando está abierto y con key por insumo: el estado nace limpio.
export default function InsumoFormDialog({ insumo, onCerrar, onGuardado }) {
  const [form, setForm] = useState(() => formInicial(insumo));
  const [errores, setErrores] = useState(ERRORES_VACIOS);
  const [enviando, setEnviando] = useState(false);
  const esEdicion = Boolean(insumo);

  const cambiar = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => ({
      ...prev,
      campos: { ...prev.campos, [campo]: "" },
    }));
  };

  const validar = () => {
    const campos = {};
    const nombre = form.nombre.trim();
    if (!nombre) campos.nombre = "El nombre es obligatorio.";
    else if (nombre.length > 100) campos.nombre = "El nombre no debe superar 100 caracteres.";

    const unidad = form.unidadMedida.trim();
    if (!unidad) campos.unidadMedida = "La unidad de medida es obligatoria.";
    else if (unidad.length > 30) campos.unidadMedida = "La unidad de medida no debe superar 30 caracteres.";

    validarDecimal(form.stockActual, {
      etiqueta: "El stock actual",
      campo: "stockActual",
      errores: campos,
      maxDecimales: 3,
      maxEnteros: 7,
    });
    validarDecimal(form.stockMinimo, {
      etiqueta: "El stock mínimo",
      campo: "stockMinimo",
      errores: campos,
      maxDecimales: 3,
      maxEnteros: 7,
    });
    validarDecimal(form.precioExtra, {
      etiqueta: "El precio extra",
      campo: "precioExtra",
      errores: campos,
      maxDecimales: 2,
      maxEnteros: 8,
    });
    return campos;
  };

  const cerrar = () => {
    if (!enviando) onCerrar();
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    if (enviando) return;

    const campos = validar();
    if (Object.keys(campos).length) {
      setErrores({ campos, general: "" });
      return;
    }

    const body = {
      nombre: form.nombre.trim(),
      unidadMedida: form.unidadMedida.trim(),
      stockActual: aNumero(form.stockActual),
      stockMinimo: aNumero(form.stockMinimo),
      precioExtra: aNumero(form.precioExtra),
    };

    setEnviando(true);
    setErrores(ERRORES_VACIOS);
    try {
      if (esEdicion) {
        await insumoService.actualizar(insumo.id, body);
      } else {
        await insumoService.crear(body);
      }
      onGuardado(esEdicion ? "Insumo actualizado" : "Insumo creado");
    } catch (error) {
      const apiErrors = erroresDeApi(error);
      if (apiErrors) {
        const rep = repartirErrores(apiErrors, CAMPOS_VACIOS);
        setErrores({ campos: rep.campos, general: "Revisa los campos marcados." });
      } else {
        setErrores({
          campos: {},
          general: mensajeError(error, "No se pudo guardar el insumo."),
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
      titulo={esEdicion ? "Editar insumo" : "Nuevo insumo"}
      descripcion={
        esEdicion
          ? insumo?.nombre
          : "Registra un insumo para el inventario, las recetas y los extras."
      }
      ancho="md"
      pie={
        <div className="flex w-full justify-end gap-2">
          <button type="button" className="btn btn-secundario" onClick={cerrar} disabled={enviando}>
            Cancelar
          </button>
          <button
            type="submit"
            form="form-insumo"
            className="btn btn-primario"
            disabled={enviando}
          >
            {enviando ? (
              <FiLoader className="animate-spin" size={16} aria-hidden="true" />
            ) : (
              <FiSave size={16} aria-hidden="true" />
            )}
            {esEdicion ? "Guardar cambios" : "Crear insumo"}
          </button>
        </div>
      }
    >
      <form id="form-insumo" onSubmit={enviar} noValidate className="space-y-4">
        {errores.general && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-peligro/25 bg-peligro-bg px-3.5 py-3 text-sm text-peligro"
          >
            <FiAlertCircle className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
            <span>{errores.general}</span>
          </div>
        )}

        <Campo etiqueta="Nombre" htmlFor="insumo-nombre" error={errores.campos.nombre} requerido>
          <input
            id="insumo-nombre"
            className="campo"
            value={form.nombre}
            maxLength={100}
            placeholder="Ej.: Queso fresco"
            aria-invalid={Boolean(errores.campos.nombre)}
            aria-describedby={errores.campos.nombre ? "insumo-nombre-error" : undefined}
            onChange={(e) => cambiar("nombre", e.target.value)}
            disabled={enviando}
          />
        </Campo>

        <Campo
          etiqueta="Unidad de medida"
          htmlFor="insumo-unidad"
          error={errores.campos.unidadMedida}
          ayuda="Cómo se mide el inventario y los extras: oz, lb, unidad, porción…"
          requerido
        >
          <input
            id="insumo-unidad"
            className="campo"
            list="unidades-insumo"
            value={form.unidadMedida}
            maxLength={30}
            placeholder="oz"
            aria-invalid={Boolean(errores.campos.unidadMedida)}
            aria-describedby={
              errores.campos.unidadMedida ? "insumo-unidad-error" : "insumo-unidad-ayuda"
            }
            onChange={(e) => cambiar("unidadMedida", e.target.value)}
            disabled={enviando}
          />
          <datalist id="unidades-insumo">
            <option value="oz" />
            <option value="lb" />
            <option value="unidad" />
            <option value="porción" />
          </datalist>
        </Campo>

        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Stock actual" htmlFor="insumo-stock" error={errores.campos.stockActual} requerido>
            <input
              id="insumo-stock"
              className="campo tabular-nums"
              inputMode="decimal"
              value={form.stockActual}
              placeholder="0"
              aria-invalid={Boolean(errores.campos.stockActual)}
              aria-describedby={errores.campos.stockActual ? "insumo-stock-error" : undefined}
              onChange={(e) => cambiar("stockActual", e.target.value)}
              disabled={enviando}
            />
          </Campo>
          <Campo etiqueta="Stock mínimo" htmlFor="insumo-minimo" error={errores.campos.stockMinimo} requerido>
            <input
              id="insumo-minimo"
              className="campo tabular-nums"
              inputMode="decimal"
              value={form.stockMinimo}
              placeholder="0"
              aria-invalid={Boolean(errores.campos.stockMinimo)}
              aria-describedby={errores.campos.stockMinimo ? "insumo-minimo-error" : undefined}
              onChange={(e) => cambiar("stockMinimo", e.target.value)}
              disabled={enviando}
            />
          </Campo>
        </div>

        <Campo
          etiqueta="Precio extra"
          htmlFor="insumo-precio"
          error={errores.campos.precioExtra}
          ayuda="Precio en USD por unidad de medida que se suma cuando el cliente lo agrega como extra."
          requerido
        >
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-tinta/40">
              $
            </span>
            <input
              id="insumo-precio"
              className="campo pl-7 tabular-nums"
              inputMode="decimal"
              value={form.precioExtra}
              placeholder="0.00"
              aria-invalid={Boolean(errores.campos.precioExtra)}
              aria-describedby={
                errores.campos.precioExtra ? "insumo-precio-error" : "insumo-precio-ayuda"
              }
              onChange={(e) => cambiar("precioExtra", e.target.value)}
              disabled={enviando}
            />
          </div>
        </Campo>
      </form>
    </Modal>
  );
}
