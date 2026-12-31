import { useState } from "react";
import {
  FiAlertTriangle,
  FiCheck,
  FiCheckCircle,
  FiPlay,
  FiLoader,
  FiX,
} from "react-icons/fi";
import Modal from "../ui/Modal";
import BadgeEstado from "../ui/BadgeEstado";
import { fechaHora } from "../../utils/fechaSV";
import { moneda, numero } from "../../utils/formato";
import { SIGUIENTE_ESTADO, esCancelable } from "../../utils/estadosPedido";

const ICONO_SIGUIENTE = {
  EN_PREPARACION: FiPlay,
  LISTO: FiCheckCircle,
  ENTREGADO: FiCheck,
};

export default function DetallePedidoDialog({
  abierto,
  pedido,
  onCerrar,
  onCambiarEstado,
  onCancelar,
  accionando,
  error,
}) {
  // El padre lo monta con key `id-estado`: cada cambio de estado reinicia esta confirmación.
  const [confirmandoCancelar, setConfirmandoCancelar] = useState(false);

  const siguiente = SIGUIENTE_ESTADO[pedido.estado];
  const IconoSiguiente = siguiente ? ICONO_SIGUIENTE[siguiente.estado] : null;
  const cancelable = esCancelable(pedido.estado);

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo={`Pedido #${pedido.id}`}
      descripcion={`${pedido.clienteNombre} · ${fechaHora(pedido.creadoEn)}`}
      ancho="lg"
      pie={
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <div>
            {cancelable && !confirmandoCancelar && (
              <button
                type="button"
                className="btn btn-peligro btn-sm"
                disabled={accionando}
                onClick={() => setConfirmandoCancelar(true)}
              >
                Cancelar pedido
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" className="btn btn-secundario btn-sm" onClick={onCerrar}>
              Cerrar
            </button>
            {siguiente && (
              <button
                type="button"
                className="btn btn-primario btn-sm"
                disabled={accionando}
                onClick={() => onCambiarEstado(pedido, siguiente.estado)}
              >
                {accionando ? (
                  <FiLoader className="animate-spin" size={15} aria-hidden="true" />
                ) : (
                  IconoSiguiente && <IconoSiguiente size={15} aria-hidden="true" />
                )}
                {siguiente.accion}
              </button>
            )}
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-peligro/25 bg-peligro-bg px-3.5 py-3 text-sm leading-relaxed text-peligro"
          >
            <FiAlertTriangle className="mt-0.5 shrink-0" size={16} aria-hidden="true" />
            <div>
              <p>{error}</p>
              <p className="mt-1 text-xs text-peligro/80">
                Recargamos el pedido con su estado más reciente.
              </p>
            </div>
          </div>
        )}

        {confirmandoCancelar && (
          <div
            role="alert"
            className="rounded-xl border border-peligro/30 bg-peligro-bg p-3.5"
          >
            <p className="text-sm font-semibold text-peligro">
              ¿Cancelar el pedido #{pedido.id}?
            </p>
            <p className="mt-1 text-xs leading-relaxed text-peligro/80">
              Se devolverá al inventario el stock de los insumos usados. Un pedido cancelado ya
              no se puede modificar.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-peligro btn-sm"
                disabled={accionando}
                onClick={() => onCancelar(pedido)}
              >
                {accionando ? (
                  <FiLoader className="animate-spin" size={14} aria-hidden="true" />
                ) : (
                  <FiX size={14} aria-hidden="true" />
                )}
                Sí, cancelar pedido
              </button>
              <button
                type="button"
                className="btn btn-secundario btn-sm"
                disabled={accionando}
                onClick={() => setConfirmandoCancelar(false)}
              >
                No, volver
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <BadgeEstado estado={pedido.estado} />
          <span className="text-xs text-tinta/50">Creado: {fechaHora(pedido.creadoEn)}</span>
          {pedido.actualizadoEn && pedido.actualizadoEn !== pedido.creadoEn && (
            <span className="text-xs text-tinta/50">
              · Actualizado: {fechaHora(pedido.actualizadoEn)}
            </span>
          )}
        </div>

        <dl className="grid gap-3 rounded-2xl bg-crema/70 p-4 sm:grid-cols-2">
          <div>
            <dt className="etiqueta">Cliente</dt>
            <dd className="mt-1 text-sm font-semibold text-tinta">{pedido.clienteNombre}</dd>
          </div>
          <div>
            <dt className="etiqueta">Teléfono</dt>
            <dd className="mt-1 text-sm text-tinta/75">{pedido.clienteTelefono || "Sin teléfono"}</dd>
          </div>
          {pedido.notas && (
            <div className="sm:col-span-2">
              <dt className="etiqueta">Notas</dt>
              <dd className="mt-1 whitespace-pre-line text-sm text-tinta/75">{pedido.notas}</dd>
            </div>
          )}
        </dl>

        <section aria-labelledby="titulo-detalle-productos">
          <h3 id="titulo-detalle-productos" className="font-display text-lg font-semibold text-tinta">
            Productos
          </h3>
          <ul className="mt-3 space-y-3">
            {pedido.detalles.map((detalle) => (
              <li key={detalle.id} className="rounded-2xl border border-borde bg-papel p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-tinta">
                      <span className="tabular-nums">{detalle.cantidad} ×</span>{" "}
                      {detalle.productoNombre}
                    </p>
                    <p className="mt-0.5 text-xs text-tinta/50 tabular-nums">
                      {moneda(detalle.precioUnitario)} c/u
                    </p>
                  </div>
                  <p className="shrink-0 font-display text-lg font-semibold tabular-nums text-tinta">
                    {moneda(detalle.subtotal)}
                  </p>
                </div>
                {detalle.ajustes?.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {detalle.ajustes.map((ajuste, indice) => (
                      <li
                        key={`${ajuste.insumoId}-${ajuste.tipo}-${indice}`}
                        className={`chip ${
                          ajuste.tipo === "QUITAR"
                            ? "border-peligro/25 bg-peligro-bg text-peligro"
                            : "border-exito/25 bg-exito-bg text-exito"
                        }`}
                      >
                        {ajuste.tipo === "QUITAR"
                          ? `Sin ${ajuste.insumoNombre}`
                          : `+ ${numero(ajuste.cantidad)} ${ajuste.insumoNombre}`}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </section>

        <div className="flex items-center justify-between rounded-2xl bg-tinta px-4 py-3 text-crema">
          <span className="text-sm text-crema/70">Total del pedido</span>
          <span className="font-display text-2xl font-semibold tabular-nums text-maiz">
            {moneda(pedido.total)}
          </span>
        </div>
      </div>
    </Modal>
  );
}
