import { useState } from "react";
import {
  FiCheckCircle,
  FiLoader,
  FiMessageCircle,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiTrash2,
} from "react-icons/fi";
import Modal from "../ui/Modal";
import EstadoVacio from "../ui/EstadoVacio";
import BadgeEstado from "../ui/BadgeEstado";
import Campo from "../ui/Campo";
import { mensajeError, moneda, numero } from "../../utils/formato";
import { erroresDeApi, repartirErrores } from "../../utils/erroresCampos";
import { enlaceWhatsApp, resumenAjustes } from "../../utils/whatsapp";
import * as pedidoService from "../../services/pedidoService";

const FORM_VACIO = { clienteNombre: "", clienteTelefono: "", notas: "" };
const ERRORES_VACIOS = { campos: {}, general: "" };

// Se monta solo cuando el panel lateral está abierto: cada apertura reinicia el formulario.
export default function CarritoDrawer({ onCerrar, carrito }) {
  const [form, setForm] = useState(FORM_VACIO);
  const [errores, setErrores] = useState(ERRORES_VACIOS);
  const [enviando, setEnviando] = useState(false);
  const [pedidoCreado, setPedidoCreado] = useState(null);

  const cambiarCampo = (campo, valor) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => ({
      ...prev,
      campos: { ...prev.campos, [campo]: "" },
    }));
  };

  const validar = () => {
    const campos = {};
    const nombre = form.clienteNombre.trim();
    if (!nombre) campos.clienteNombre = "El nombre es obligatorio.";
    else if (nombre.length > 100) campos.clienteNombre = "El nombre no debe superar 100 caracteres.";
    if (form.clienteTelefono.trim().length > 20) {
      campos.clienteTelefono = "El teléfono no debe superar 20 caracteres.";
    }
    if (form.notas.trim().length > 300) campos.notas = "Las notas no deben superar 300 caracteres.";
    return campos;
  };

  const enviar = async (evento) => {
    evento.preventDefault();
    if (enviando) return;

    const campos = validar();
    if (Object.keys(campos).length) {
      setErrores({ campos, general: "" });
      return;
    }

    const payload = {
      clienteNombre: form.clienteNombre.trim(),
      clienteTelefono: form.clienteTelefono.trim() || null,
      notas: form.notas.trim() || null,
      items: carrito.items.map((it) => ({
        productoId: it.productoId,
        cantidad: it.cantidad,
        quitarInsumoIds: it.quitar.map((q) => q.insumoId),
        agregarInsumos: it.agregar.map((a) => ({
          insumoId: a.insumoId,
          cantidad: Number(a.cantidad),
        })),
      })),
    };

    setEnviando(true);
    setErrores(ERRORES_VACIOS);
    try {
      const creado = await pedidoService.crear(payload);
      setPedidoCreado(creado);
      carrito.limpiar();
      setForm(FORM_VACIO);
    } catch (error) {
      const apiErrors = erroresDeApi(error);
      const general = mensajeError(error, "No se pudo enviar el pedido. Intenta de nuevo.");
      if (apiErrors) {
        const rep = repartirErrores(
          apiErrors,
          { clienteNombre: "", clienteTelefono: "", notas: "", items: "" },
          { items: carrito.items.length },
        );
        if (!rep.campos.items) {
          const mensajeItem = rep.filas.items
            .flatMap((fila) => Object.values(fila))
            .find(Boolean);
          if (mensajeItem) rep.campos.items = mensajeItem;
        }
        setErrores({ campos: rep.campos, general });
      } else {
        setErrores({ campos: {}, general });
      }
    } finally {
      setEnviando(false);
    }
  };

  const cerrarYReiniciar = () => {
    onCerrar();
  };

  const titulo = pedidoCreado ? "Pedido confirmado" : "Tu pedido";
  const descripcion = pedidoCreado
    ? `Pedido #${pedidoCreado.id} registrado`
    : carrito.items.length
      ? `${carrito.cantidadTotal} ${carrito.cantidadTotal === 1 ? "unidad" : "unidades"} en el pedido`
      : "Arma tu pedido";

  let contenido;

  if (pedidoCreado) {
    contenido = (
      <div className="space-y-5">
        <div className="flex flex-col items-center text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-exito-bg text-exito">
            <FiCheckCircle size={34} aria-hidden="true" />
          </span>
          <h3 className="mt-3 font-display text-2xl font-semibold text-tinta">¡Pedido recibido!</h3>
          <p className="mt-1 max-w-sm text-sm leading-relaxed text-tinta/60">
            Tu pedido <span className="font-semibold text-tinta">#{pedidoCreado.id}</span> quedó
            registrado y lo preparamos por orden de llegada.
          </p>
        </div>

        <div className="rounded-2xl border border-borde bg-crema/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="etiqueta">Resumen</p>
            <BadgeEstado estado={pedidoCreado.estado} />
          </div>
          <ul className="mt-3 space-y-2.5 text-sm">
            {pedidoCreado.detalles.map((detalle) => (
              <li key={detalle.id} className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="font-semibold tabular-nums">{detalle.cantidad} ×</span>{" "}
                  {detalle.productoNombre}
                  {detalle.ajustes?.length > 0 && (
                    <span className="mt-0.5 block text-xs text-tinta/55">
                      {resumenAjustes(detalle.ajustes)}
                    </span>
                  )}
                </span>
                <span className="shrink-0 font-semibold tabular-nums">{moneda(detalle.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-borde pt-3">
            <span className="text-sm font-semibold text-tinta">Total</span>
            <span className="font-display text-xl font-semibold tabular-nums text-tinta">
              {moneda(pedidoCreado.total)}
            </span>
          </div>
          <p className="mt-2 text-xs text-tinta/50">A nombre de {pedidoCreado.clienteNombre}</p>
        </div>

        <div className="space-y-2">
          <a
            className="btn btn-verde w-full"
            href={enlaceWhatsApp(pedidoCreado)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <FiMessageCircle size={18} aria-hidden="true" /> Enviar pedido por WhatsApp
          </a>
          <p className="text-center text-xs leading-relaxed text-tinta/50">
            Se abrirá WhatsApp con el resumen listo para enviar a la pupusería.
          </p>
        </div>

        <button type="button" className="btn btn-secundario w-full" onClick={cerrarYReiniciar}>
          Hacer otro pedido
        </button>
      </div>
    );
  } else if (carrito.items.length === 0) {
    contenido = (
      <div className="py-6">
        <EstadoVacio
          icono={FiShoppingBag}
          titulo="Tu pedido está vacío"
          descripcion="Agrega pupusas del menú y personalízalas: quita lo que no te guste o pide extras."
        >
          <button type="button" className="btn btn-primario" onClick={onCerrar}>
            Ver el menú
          </button>
        </EstadoVacio>
      </div>
    );
  } else {
    contenido = (
      <form onSubmit={enviar} className="space-y-5" noValidate>
        <ul className="space-y-3">
          {carrito.items.map((item) => (
            <li key={item.clave} className="rounded-2xl border border-borde bg-crema/50 p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold leading-snug text-tinta">{item.nombre}</p>
                  <p className="mt-0.5 text-xs text-tinta/50 tabular-nums">
                    {moneda(item.precioUnitario)} c/u
                  </p>
                </div>
                <button
                  type="button"
                  className="btn-icono h-8 w-8 shrink-0 text-tinta/45 hover:text-peligro"
                  onClick={() => carrito.quitar(item.clave)}
                  aria-label={`Quitar ${item.nombre} del pedido`}
                >
                  <FiTrash2 size={16} />
                </button>
              </div>

              {(item.quitar.length > 0 || item.agregar.length > 0) && (
                <div className="mt-2 space-y-1 text-xs">
                  {item.quitar.length > 0 && (
                    <p className="text-peligro">
                      Sin: {item.quitar.map((q) => q.nombre).join(", ")}
                    </p>
                  )}
                  {item.agregar.map((a) => (
                    <p key={a.insumoId} className="text-exito">
                      + {numero(a.cantidad)} {a.unidadMedida} de {a.nombre} (
                      {moneda(Number(a.cantidad) * Number(a.precioExtra))})
                    </p>
                  ))}
                </div>
              )}

              <div className="mt-3 flex items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-xl border border-borde bg-papel">
                  <button
                    type="button"
                    className="btn-icono h-9 w-9"
                    onClick={() => carrito.cambiarCantidad(item.clave, item.cantidad - 1)}
                    disabled={item.cantidad <= 1}
                    aria-label="Quitar una unidad"
                  >
                    <FiMinus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold tabular-nums">
                    {item.cantidad}
                  </span>
                  <button
                    type="button"
                    className="btn-icono h-9 w-9"
                    onClick={() => carrito.cambiarCantidad(item.clave, item.cantidad + 1)}
                    disabled={item.cantidad >= 99}
                    aria-label="Agregar una unidad"
                  >
                    <FiPlus size={14} />
                  </button>
                </div>
                <p className="font-display text-lg font-semibold tabular-nums text-tinta">
                  {moneda(item.subtotal)}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="text-xs font-semibold text-tinta/45 underline-offset-4 hover:text-peligro hover:underline"
          onClick={carrito.limpiar}
        >
          Vaciar pedido
        </button>

        {errores.general && (
          <div
            role="alert"
            className="rounded-xl border border-peligro/25 bg-peligro-bg px-3.5 py-3 text-sm leading-relaxed text-peligro"
          >
            {errores.general}
          </div>
        )}

        <fieldset className="space-y-3">
          <legend className="font-display text-lg font-semibold text-tinta">Tus datos</legend>
          <Campo
            etiqueta="Nombre"
            htmlFor="clienteNombre"
            error={errores.campos.clienteNombre}
            requerido
          >
            <input
              id="clienteNombre"
              className="campo"
              value={form.clienteNombre}
              maxLength={100}
              autoComplete="name"
              placeholder="¿A nombre de quién preparamos?"
              aria-invalid={Boolean(errores.campos.clienteNombre)}
              aria-describedby={errores.campos.clienteNombre ? "clienteNombre-error" : undefined}
              onChange={(e) => cambiarCampo("clienteNombre", e.target.value)}
              disabled={enviando}
            />
          </Campo>
          <Campo
            etiqueta="Teléfono o WhatsApp"
            htmlFor="clienteTelefono"
            error={errores.campos.clienteTelefono}
            ayuda="Opcional. Para avisarte cuando esté listo."
          >
            <input
              id="clienteTelefono"
              className="campo"
              value={form.clienteTelefono}
              maxLength={20}
              type="tel"
              autoComplete="tel"
              placeholder="7000-0000"
              aria-invalid={Boolean(errores.campos.clienteTelefono)}
              aria-describedby={
                errores.campos.clienteTelefono
                  ? "clienteTelefono-error"
                  : "clienteTelefono-ayuda"
              }
              onChange={(e) => cambiarCampo("clienteTelefono", e.target.value)}
              disabled={enviando}
            />
          </Campo>
          <Campo
            etiqueta="Notas para la cocina"
            htmlFor="notas"
            error={errores.campos.notas}
            ayuda="Opcional. Ej.: para llevar, apenas doraditas."
          >
            <textarea
              id="notas"
              className="campo min-h-[76px] resize-y"
              value={form.notas}
              maxLength={300}
              rows={2}
              placeholder="¿Algo que debamos saber?"
              aria-invalid={Boolean(errores.campos.notas)}
              aria-describedby={errores.campos.notas ? "notas-error" : "notas-ayuda"}
              onChange={(e) => cambiarCampo("notas", e.target.value)}
              disabled={enviando}
            />
          </Campo>
          {errores.campos.items && (
            <p role="alert" className="text-xs font-medium text-peligro">
              {errores.campos.items}
            </p>
          )}
        </fieldset>

        <div className="rounded-2xl bg-tinta px-4 py-3.5 text-crema">
          <div className="flex items-center justify-between">
            <span className="text-sm text-crema/70">Total del pedido</span>
            <span className="font-display text-2xl font-semibold tabular-nums text-maiz">
              {moneda(carrito.total)}
            </span>
          </div>
          <p className="mt-1 text-[11px] leading-relaxed text-crema/50">
            Al confirmar, reservamos los insumos de tu pedido y entra a la cola de la cocina.
          </p>
        </div>

        <div className="space-y-2">
          <button
            type="submit"
            className="btn btn-primario w-full"
            disabled={enviando || carrito.items.length === 0}
          >
            {enviando ? (
              <>
                <FiLoader className="animate-spin" size={18} aria-hidden="true" /> Confirmando
                pedido…
              </>
            ) : (
              <>Confirmar pedido · {moneda(carrito.total)}</>
            )}
          </button>
          <p className="text-center text-[11px] text-tinta/45">
            Luego podrás enviar el resumen por WhatsApp a la pupusería.
          </p>
        </div>
      </form>
    );
  }

  return (
    <Modal abierto onCerrar={onCerrar} titulo={titulo} descripcion={descripcion} lateral>
      {contenido}
    </Modal>
  );
}
