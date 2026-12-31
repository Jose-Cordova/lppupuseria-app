// Quita parámetros vacíos para no ensuciar la URL.
export const limpiar = (objeto = {}) =>
  Object.fromEntries(
    Object.entries(objeto).filter(([, v]) => v !== undefined && v !== null && v !== ""),
  );

// Recorre todas las páginas de un listado paginado (tamano máximo permitido: 100).
export async function traerTodo(pedirPagina, params = {}, tamano = 100) {
  const primera = await pedirPagina({ ...params, pagina: 0, tamano });
  const contenido = [...(primera?.contenido || [])];
  const total = Number(primera?.total || 0);
  let pagina = 1;

  while (contenido.length < total && pagina < 100) {
    const siguiente = await pedirPagina({ ...params, pagina, tamano });
    const filas = siguiente?.contenido || [];
    if (!filas.length) break;
    contenido.push(...filas);
    pagina += 1;
  }
  return contenido;
}
