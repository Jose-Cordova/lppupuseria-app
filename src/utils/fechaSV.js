// Fechas mostradas en hora de El Salvador (America/El_Salvador).
const ZONA = "America/El_Salvador";

const fmtFechaHora = new Intl.DateTimeFormat("es-SV", {
  timeZone: ZONA,
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const fmtHora = new Intl.DateTimeFormat("es-SV", {
  timeZone: ZONA,
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

const fmtFechaLarga = new Intl.DateTimeFormat("es-SV", {
  timeZone: ZONA,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

const fmtClave = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONA,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const aFecha = (valor) => {
  if (!valor) return null;
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
};

export const fechaHora = (iso) => {
  const fecha = aFecha(iso);
  return fecha ? fmtFechaHora.format(fecha) : "—";
};

export const hora = (iso) => {
  const fecha = aFecha(iso);
  return fecha ? fmtHora.format(fecha) : "—";
};

export const fechaLarga = (valor = new Date()) => {
  const fecha = aFecha(valor) ?? new Date();
  const texto = fmtFechaLarga.format(fecha);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

// "2026-12-30" en zona horaria de El Salvador, para comparar días.
export const claveDiaSV = (valor = new Date()) => {
  const fecha = aFecha(valor) ?? new Date();
  return fmtClave.format(fecha);
};

export const esHoy = (iso) => {
  if (!iso) return false;
  return claveDiaSV(iso) === claveDiaSV(new Date());
};
