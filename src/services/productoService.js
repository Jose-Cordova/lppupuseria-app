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

export const crear = (body) => api.post("/productos", body).then((r) => r.data);

export const actualizar = (id, body) =>
  api.put(`/productos/${id}`, body).then((r) => r.data);

export const cambiarActivo = (id, activo) =>
  api.patch(`/productos/${id}/activo`, { activo }).then((r) => r.data);

export const traerCatalogoCompleto = (params = {}) =>
  traerTodo(listarCatalogo, params);

export const traerGestionCompleta = (params = {}) =>
  traerTodo(listarGestion, params);
