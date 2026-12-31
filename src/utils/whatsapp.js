// Pedido por WhatsApp sin API de Meta: enlace wa.me con el resumen escrito.
import { moneda, numero } from "./formato";

const numeroDestino = () =>
  (import.meta.env.VITE_WHATSAPP_NUMERO || "50370000000").replace(/\D/g, "");

export const resumenAjustes = (ajustes = []) =>
  ajustes
    .map((a) =>
      a.tipo === "QUITAR" ? `sin ${a.insumoNombre}` : `+${numero(a.cantidad)} ${a.insumoNombre}`,
    )
    .join(" · ");

export function construirMensajePedido(pedido) {
  const lineas = [];
  lineas.push("¡Hola LPPupusería! Hice un pedido desde la app.");
  lineas.push("");
  lineas.push(`Pedido #${pedido.id} a nombre de ${pedido.clienteNombre}`);
  if (pedido.clienteTelefono) lineas.push(`Teléfono: ${pedido.clienteTelefono}`);
  lineas.push("");
  (pedido.detalles || []).forEach((d) => {
    const extra = d.ajustes?.length ? ` (${resumenAjustes(d.ajustes)})` : "";
    lineas.push(`• ${d.cantidad} × ${d.productoNombre}${extra} — ${moneda(d.subtotal)}`);
  });
  if (pedido.notas) {
    lineas.push("");
    lineas.push(`Notas: ${pedido.notas}`);
  }
  lineas.push("");
  lineas.push(`Total: ${moneda(pedido.total)}`);
  lineas.push("");
  lineas.push("¿Me confirman el tiempo de preparación, por favor?");
  return lineas.join("\n");
}

export function enlaceWhatsApp(pedido) {
  const texto = encodeURIComponent(construirMensajePedido(pedido));
  const numero = numeroDestino();
  return numero ? `https://wa.me/${numero}?text=${texto}` : `https://wa.me/?text=${texto}`;
}
