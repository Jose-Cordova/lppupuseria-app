import api from "../api/axiosConfig";

export const login = (credenciales) =>
  api.post("/auth/login", credenciales).then((r) => r.data);
