// Resumen legible de los ajustes de un detalle: "sin X · +0.5 Y".
import { numero } from "./formato";

export const resumenAjustes = (ajustes = []) =>
  ajustes
    .map((a) =>
      a.tipo === "QUITAR" ? `sin ${a.insumoNombre}` : `+${numero(a.cantidad)} ${a.insumoNombre}`,
    )
    .join(" · ");
