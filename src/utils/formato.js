// Formato de moneda, cantidades y mensajes de error de la API (ProblemDetail).

const formatoMoneda = new Intl.NumberFormat("es-SV", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const moneda = (valor) => formatoMoneda.format(Number(valor ?? 0));

export const redondear2 = (valor) => Math.round((Number(valor) + Number.EPSILON) * 100) / 100;

export const redondear3 = (valor) => Math.round((Number(valor) + Number.EPSILON) * 1000) / 1000;

// Cantidades de inventario (hasta 3 decimales) sin ceros de relleno.
export const numero = (valor, maxDecimales = 3) => {
  const n = Number(valor ?? 0);
  if (!Number.isFinite(n)) return "0";
  return new Intl.NumberFormat("es-SV", { maximumFractionDigits: maxDecimales }).format(n);
};

// Lee el mensaje de un error de axios. El backend responde ProblemDetail (RFC 9457):
// { title, status, detail, instance, errors? }
export const mensajeError = (error, porDefecto = "No se pudo completar la operación.") => {
  const data = error?.response?.data;
  if (data && typeof data === "object") {
    if (data.detail) return data.detail;
    if (data.message) return data.message;
    if (data.title) return data.title;
  }
  if (error?.code === "ERR_NETWORK") {
    return "No se pudo conectar con la API. Verifica que el servidor esté encendido.";
  }
  const status = error?.response?.status;
  if (status === 401) return "No estás autenticado o tu sesión expiró.";
  if (status === 403) return "No tienes permisos para realizar esta acción.";
  if (status === 404) return "El recurso solicitado no existe.";
  if (status === 409) return "La operación entra en conflicto con el estado actual. Recarga e intenta de nuevo.";
  return porDefecto;
};
