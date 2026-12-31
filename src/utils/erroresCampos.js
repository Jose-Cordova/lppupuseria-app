// El backend responde 400 con ProblemDetail y la propiedad "errors": { "campo": "mensaje" }.
// En listas el campo llega con índice: "insumos[0].cantidad".
export const erroresDeApi = (error) => {
  const errors = error?.response?.data?.errors;
  return errors && typeof errors === "object" && Object.keys(errors).length ? errors : null;
};

// vacio: { campo: "" } para errores planos del formulario.
// listas: { insumos: 3 } = cuántas filas tiene cada lista; devuelve filas.insumos[i] = { cantidad: "..." }.
export const repartirErrores = (errores, vacio = {}, listas = {}) => {
  const campos = { ...vacio };
  const filas = Object.fromEntries(
    Object.entries(listas).map(([nombre, n]) => [nombre, Array.from({ length: n }, () => ({}))]),
  );

  Object.entries(errores || {}).forEach(([campo, mensaje]) => {
    const m = campo.match(/^(\w+)\[(\d+)\]\.(\w+)/);
    const fila = m && filas[m[1]]?.[Number(m[2])];
    if (fila) {
      if (!fila[m[3]]) fila[m[3]] = mensaje;
      return;
    }
    const base = campo.split(/[.[]/)[0];
    if (!campos[base]) campos[base] = mensaje;
  });

  return { campos, filas };
};

export const hayErrores = (errores) =>
  Object.values(errores || {}).some((valor) => {
    if (Array.isArray(valor)) {
      return valor.some((fila) => fila && typeof fila === "object" && hayErrores(fila));
    }
    if (valor && typeof valor === "object") return hayErrores(valor);
    return Boolean(valor);
  });
