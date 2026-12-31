export const ESTADOS_PEDIDO = [
  "PENDIENTE",
  "EN_PREPARACION",
  "LISTO",
  "ENTREGADO",
  "CANCELADO",
];

export const ETIQUETA_ESTADO = {
  PENDIENTE: "Pendiente",
  EN_PREPARACION: "En preparación",
  LISTO: "Listo",
  ENTREGADO: "Entregado",
  CANCELADO: "Cancelado",
};

// Estilos de cada estado (chip, borde lateral y barra).
export const ESTILO_ESTADO = {
  PENDIENTE: {
    chip: "border-alerta/25 bg-alerta-bg text-alerta",
    borde: "border-l-alerta",
    barra: "bg-alerta",
  },
  EN_PREPARACION: {
    chip: "border-info/25 bg-info-bg text-info",
    borde: "border-l-info",
    barra: "bg-info",
  },
  LISTO: {
    chip: "border-exito/25 bg-exito-bg text-exito",
    borde: "border-l-exito",
    barra: "bg-exito",
  },
  ENTREGADO: {
    chip: "border-borde-fuerte bg-tinta/[0.06] text-tinta/70",
    borde: "border-l-tinta/30",
    barra: "bg-tinta/40",
  },
  CANCELADO: {
    chip: "border-peligro/25 bg-peligro-bg text-peligro",
    borde: "border-l-peligro",
    barra: "bg-peligro",
  },
};

// Siguiente paso del flujo normal (las demás transiciones se rechazan con 409).
export const SIGUIENTE_ESTADO = {
  PENDIENTE: { estado: "EN_PREPARACION", accion: "Iniciar preparación" },
  EN_PREPARACION: { estado: "LISTO", accion: "Marcar como listo" },
  LISTO: { estado: "ENTREGADO", accion: "Marcar entregado" },
};

export const esEstadoFinal = (estado) => estado === "ENTREGADO" || estado === "CANCELADO";

export const esCancelable = (estado) => !esEstadoFinal(estado);
