import api from "../api/axiosConfig";
import { limpiar, traerTodo } from "./helpers";

export const listar = (params = {}) =>
  api.get("/insumos", { params: limpiar(params) }).then((r) => r.data);

export const listarActivos = () =>
  api.get("/insumos/activos").then((r) => r.data);

export const obtener = (id) => api.get(`/insumos/${id}`).then((r) => r.data);

export const crear = (body) => api.post("/insumos", body).then((r) => r.data);

export const actualizar = (id, body) =>
  api.put(`/insumos/${id}`, body).then((r) => r.data);

export const cambiarActivo = (id, activo) =>
  api.patch(`/insumos/${id}/activo`, { activo }).then((r) => r.data);

export const traerTodos = (params = {}) => traerTodo(listar, params);
