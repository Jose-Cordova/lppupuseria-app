import { ETIQUETA_ESTADO, ESTILO_ESTADO } from "../../utils/estadosPedido";

export default function BadgeEstado({ estado, className = "" }) {
  const estilo = ESTILO_ESTADO[estado] || ESTILO_ESTADO.PENDIENTE;
  const punto = {
    PENDIENTE: "bg-alerta",
    EN_PREPARACION: "bg-info",
    LISTO: "bg-exito",
    ENTREGADO: "bg-tinta/40",
    CANCELADO: "bg-peligro",
  }[estado];

  return (
    <span className={`chip ${estilo.chip} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${punto}`} aria-hidden="true" />
      {ETIQUETA_ESTADO[estado] || estado}
    </span>
  );
}
