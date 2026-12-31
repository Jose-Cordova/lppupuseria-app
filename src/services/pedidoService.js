import api from "../api/axiosConfig";
import { limpiar, traerTodo } from "./helpers";

export const crear = (body) => api.post("/pedidos", body).then((r) => r.data);

export const listar = (params = {}) =>
  api.get("/pedidos", { params: limpiar(params) }).then((r) => r.data);

export const obtener = (id) => api.get(`/pedidos/${id}`).then((r) => r.data);

export const cambiarEstado = (id, estado) =>
  api.patch(`/pedidos/${id}/estado`, { estado }).then((r) => r.data);

export const traerTodos = (params = {}) => traerTodo(listar, params);
