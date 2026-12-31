import { useMemo, useState } from "react";
import { FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";
import Modal from "../ui/Modal";
import { moneda, numero, redondear2, redondear3 } from "../../utils/formato";

const PATRON_CANTIDAD = /^\d{0,4}(\.\d{0,3})?$/;

const aNumero = (texto) => {
  if (texto === "" || texto == null) return 0;
  const n = Number(String(texto).replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
};

// Se monta solo cuando hay un producto seleccionado: el estado nace limpio en cada apertura.
export default function PersonalizarDialog({
  producto,
  extrasCatalogo = [],
  onCerrar,
  onAgregar,
}) {
  const [quitarIds, setQuitarIds] = useState([]);
  const [extras, setExtras] = useState({});
  const [cantidad, setCantidad] = useState(1);
  const [error, setError] = useState("");

  const receta = useMemo(() => producto?.insumos ?? [], [producto]);

  const extrasDisponibles = useMemo(() => {
    const enReceta = new Set(receta.map((i) => i.insumoId));
    return extrasCatalogo.filter((e) => !enReceta.has(e.insumoId));
  }, [extrasCatalogo, receta]);

  const seleccionados = useMemo(
    () =>
      extrasDisponibles
        .map((e) => ({ ...e, cantidadNum: aNumero(extras[e.insumoId] ?? "") }))
        .filter((e) => Number.isFinite(e.cantidadNum) && e.cantidadNum > 0),
    [extrasDisponibles, extras],
  );

  const precioUnitario = useMemo(() => {
    if (!producto) return 0;
    const base = Number(producto.precio);
    return redondear2(
      seleccionados.reduce((suma, e) => suma + e.cantidadNum * Number(e.precioExtra), base),
    );
  }, [producto, seleccionados]);

  const subtotal = redondear2(precioUnitario * cantidad);

  if (!producto) return null;

  const alternarQuitar = (insumoId) => {
    setQuitarIds((prev) =>
      prev.includes(insumoId) ? prev.filter((id) => id !== insumoId) : [...prev, insumoId],
    );
  };

  const cambiarExtra = (insumoId, valor) => {
    if (!PATRON_CANTIDAD.test(valor)) return;
    setExtras((prev) => ({ ...prev, [insumoId]: valor }));
    setError("");
  };

  const ajustarExtra = (insumoId, delta) => {
    const actual = aNumero(extras[insumoId] ?? "");
    const base = Number.isFinite(actual) ? actual : 0;
    const nuevo = Math.max(0, Math.min(9999, redondear3(base + delta)));
    setExtras((prev) => ({ ...prev, [insumoId]: nuevo === 0 ? "" : String(nuevo) }));
    setError("");
  };

  const enviar = () => {
    if (!producto.activo) {
      setError("Este producto ya no está disponible.");
      return;
    }
    const quitar = receta
      .filter((i) => quitarIds.includes(i.insumoId))
      .map((i) => ({
        insumoId: i.insumoId,
        nombre: i.insumoNombre,
        cantidad: Number(i.cantidad),
        unidadMedida: i.unidadMedida,
      }));
    const agregar = seleccionados.map((e) => ({
      insumoId: e.insumoId,
      nombre: e.nombre,
      unidadMedida: e.unidadMedida,
      cantidad: e.cantidadNum,
      precioExtra: Number(e.precioExtra),
    }));

    const firmaQuitar = quitar.map((q) => q.insumoId).sort((a, b) => a - b).join(",");
    const firmaAgregar = agregar
      .map((a) => `${a.insumoId}:${a.cantidad}`)
      .sort()
      .join(",");

    onAgregar({
      clave: `${producto.id}|${firmaQuitar}|${firmaAgregar}`,
      productoId: producto.id,
      nombre: producto.nombre,
      precioBase: Number(producto.precio),
      cantidad,
      quitar,
      agregar,
      precioUnitario,
      subtotal,
    });
  };

  return (
    <Modal
      abierto
      onCerrar={onCerrar}
      titulo="Arma tu pupusa"
      descripcion={producto.nombre}
      ancho="lg"
      pie={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-tinta/55 tabular-nums">
              {moneda(precioUnitario)} c/u × {cantidad}
            </p>
            <p className="font-display text-2xl font-semibold leading-tight text-tinta tabular-nums">
              {moneda(subtotal)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-secundario" onClick={onCerrar}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primario" onClick={enviar}>
              <FiShoppingBag size={16} aria-hidden="true" /> Agregar al pedido
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Cantidad */}
        <div className="flex items-center justify-between gap-4 rounded-2xl bg-crema/70 p-4">
          <div>
            <p className="etiqueta">Cantidad</p>
            <p className="mt-1 text-sm text-tinta/60">
              Precio base <span className="font-semibold text-tinta tabular-nums">{moneda(producto.precio)}</span> c/u
            </p>
          </div>
          <div className="inline-flex items-center rounded-xl border border-borde bg-papel">
            <button
              type="button"
              className="btn-icono h-10 w-10"
              onClick={() => setCantidad((c) => Math.max(1, c - 1))}
              disabled={cantidad <= 1}
              aria-label="Quitar una pupusa"
            >
              <FiMinus size={16} />
            </button>
            <span className="w-10 text-center font-display text-lg font-semibold tabular-nums" aria-live="polite">
              {cantidad}
            </span>
            <button
              type="button"
              className="btn-icono h-10 w-10"
              onClick={() => setCantidad((c) => Math.min(99, c + 1))}
              disabled={cantidad >= 99}
              aria-label="Agregar una pupusa"
            >
              <FiPlus size={16} />
            </button>
          </div>
        </div>

        {/* Receta */}
        <section aria-labelledby="titulo-receta">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="titulo-receta" className="font-display text-lg font-semibold">
              La receta
            </h3>
            <span className="text-xs text-tinta/50">Quitar no cambia el precio</span>
          </div>
          <p className="mt-1 text-sm text-tinta/60">Marca lo que quieras quitar de tu pupusa.</p>
          <div className="mt-3 space-y-2">
            {receta.map((insumo) => {
              const quitado = quitarIds.includes(insumo.insumoId);
              return (
                <label
                  key={insumo.insumoId}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                    quitado
                      ? "border-peligro/30 bg-peligro-bg/50"
                      : "border-borde bg-crema/60 hover:border-borde-fuerte"
                  }`}
                >
                  <span className="min-w-0">
                    <span
                      className={`block text-sm font-semibold ${
                        quitado ? "text-tinta/45 line-through" : "text-tinta"
                      }`}
                    >
                      {insumo.insumoNombre}
                    </span>
                    <span className="text-xs text-tinta/50">
                      {numero(insumo.cantidad)} {insumo.unidadMedida} en la receta
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <span
                      className={`text-xs font-semibold ${quitado ? "text-peligro" : "text-tinta/45"}`}
                    >
                      {quitado ? "Se quita" : "Quitar"}
                    </span>
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-terracota"
                      checked={quitado}
                      onChange={() => alternarQuitar(insumo.insumoId)}
                      aria-label={`Quitar ${insumo.insumoNombre}`}
                    />
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Extras */}
        <section aria-labelledby="titulo-extras">
          <div className="flex items-baseline justify-between gap-3">
            <h3 id="titulo-extras" className="font-display text-lg font-semibold">
              Agrega extras
            </h3>
            <span className="text-xs text-tinta/50">Se cobran por unidad</span>
          </div>
          <p className="mt-1 text-sm text-tinta/60">
            Súmale más sabor. Escribe la cantidad que quieres agregar a cada pupusa.
          </p>

          {extrasDisponibles.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-borde-fuerte bg-crema/50 px-4 py-4 text-sm text-tinta/55">
              Este producto ya incluye todos los insumos disponibles.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {extrasDisponibles.map((extra) => {
                const valor = extras[extra.insumoId] ?? "";
                const cantidadNum = aNumero(valor);
                const activo = Number.isFinite(cantidadNum) && cantidadNum > 0;
                return (
                  <div
                    key={extra.insumoId}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${
                      activo ? "border-exito/40 bg-exito-bg/40" : "border-borde bg-crema/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-tinta">{extra.nombre}</p>
                      <p className="text-xs text-tinta/50 tabular-nums">
                        +{moneda(extra.precioExtra)} por {extra.unidadMedida}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        className="btn-icono h-9 w-9 border border-borde bg-papel"
                        onClick={() => ajustarExtra(extra.insumoId, -1)}
                        aria-label={`Quitar una ${extra.unidadMedida} de ${extra.nombre}`}
                      >
                        <FiMinus size={14} />
                      </button>
                      <input
                        type="text"
                        inputMode="decimal"
                        className="campo h-9 w-16 px-2 py-1 text-center tabular-nums"
                        placeholder="0"
                        value={valor}
                        onChange={(e) => cambiarExtra(extra.insumoId, e.target.value)}
                        aria-label={`Cantidad de ${extra.nombre} en ${extra.unidadMedida}`}
                      />
                      <span className="w-9 text-xs text-tinta/50">{extra.unidadMedida}</span>
                      <button
                        type="button"
                        className="btn-icono h-9 w-9 border border-borde bg-papel"
                        onClick={() => ajustarExtra(extra.insumoId, 1)}
                        aria-label={`Agregar una ${extra.unidadMedida} de ${extra.nombre}`}
                      >
                        <FiPlus size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {error && (
          <p role="alert" className="rounded-xl border border-peligro/25 bg-peligro-bg px-3.5 py-3 text-sm text-peligro">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
