// Estado activo/inactivo reutilizable en tablas y tarjetas móviles.
export default function ChipActivo({ activo }) {
  return (
    <span
      className={`chip shrink-0 ${
        activo
          ? "border-exito/25 bg-exito-bg text-exito"
          : "border-borde-fuerte bg-tinta/[0.06] text-tinta/55"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${activo ? "bg-exito" : "bg-tinta/35"}`}
        aria-hidden="true"
      />
      {activo ? "Activo" : "Inactivo"}
    </span>
  );
}
