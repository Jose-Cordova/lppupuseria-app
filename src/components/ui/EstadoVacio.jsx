export default function EstadoVacio({ icono: Icono, titulo, descripcion, children }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {Icono && (
        <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl border border-borde bg-crema text-tinta/45">
          <Icono size={26} aria-hidden="true" />
        </span>
      )}
      <h3 className="font-display text-xl font-semibold text-tinta">{titulo}</h3>
      {descripcion && (
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-tinta/60">{descripcion}</p>
      )}
      {children && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  );
}
