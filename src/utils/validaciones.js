// Validación de números decimales con las mismas reglas que los DTO del backend.
export const aNumero = (texto) => Number(String(texto ?? "").trim().replace(",", "."));

export const validarDecimal = (
  texto,
  { etiqueta, campo, errores, maxDecimales = 3, maxEnteros = 7, permitirCero = true },
) => {
  const t = String(texto ?? "").trim().replace(",", ".");
  if (!t) {
    errores[campo] = `${etiqueta} es obligatorio.`;
    return;
  }
  if (!/^\d+(\.\d+)?$/.test(t)) {
    errores[campo] = `${etiqueta} debe ser un número válido.`;
    return;
  }
  const [entera, decimal = ""] = t.split(".");
  if (entera.replace(/^0+(?=\d)/, "").length > maxEnteros) {
    errores[campo] = `${etiqueta} admite máximo ${maxEnteros} enteros.`;
    return;
  }
  if (decimal.length > maxDecimales) {
    errores[campo] = `${etiqueta} admite máximo ${maxDecimales} decimales.`;
    return;
  }
  const n = Number(t);
  if (!permitirCero && n <= 0) {
    errores[campo] = `${etiqueta} debe ser mayor que 0.`;
    return;
  }
  if (n < 0) {
    errores[campo] = `${etiqueta} no puede ser negativo.`;
  }
};
