import api from "../api/axiosConfig";
import { limpiar, traerTodo } from "./helpers";

// Catálogo público: solo productos activos.
export const listarCatalogo = (params = {}) =>
  api.get("/productos", { params: limpiar(params) }).then((r) => r.data);

export const obtenerCatalogo = (id) =>
  api.get(`/productos/${id}`).then((r) => r.data);

// Gestión (ADMIN): incluye productos inactivos.
export const listarGestion = (params = {}) =>
  api.get("/productos/gestion", { params: limpiar(params) }).then((r) => r.data);

export const obtenerGestion = (id) =>
  api.get(`/productos/gestion/${id}`).then((r) => r.data);

// El backend recibe multipart: parte "dto" (JSON) y parte "archivo" (imagen opcional).
const aFormData = (body, archivo) => {
  const datos = new FormData();
  datos.append("dto", new Blob([JSON.stringify(body)], { type: "application/json" }));
  if (archivo) datos.append("archivo", archivo);
  return datos;
};

export const crear = (body, archivo) =>
  api.post("/productos", aFormData(body, archivo)).then((r) => r.data);

export const actualizar = (id, body, archivo) =>
  api.put(`/productos/${id}`, aFormData(body, archivo)).then((r) => r.data);

export const cambiarActivo = (id, activo) =>
  api.patch(`/productos/${id}/activo`, { activo }).then((r) => r.data);

export const traerCatalogoCompleto = (params = {}) =>
  traerTodo(listarCatalogo, params);

export const traerGestionCompleta = (params = {}) =>
  traerTodo(listarGestion, params);
