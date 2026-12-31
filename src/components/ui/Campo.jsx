// Envoltura de campo de formulario: etiqueta, control y mensaje de error/ayuda.
export default function Campo({ etiqueta, htmlFor, error, ayuda, requerido = false, children }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="etiqueta mb-1.5 block">
        {etiqueta}
        {requerido && <span className="ml-0.5 text-terracota" aria-hidden="true">*</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-xs font-medium text-peligro">
          {error}
        </p>
      ) : ayuda ? (
        <p id={`${htmlFor}-ayuda`} className="mt-1.5 text-xs text-tinta/50">
          {ayuda}
        </p>
      ) : null}
    </div>
  );
}
