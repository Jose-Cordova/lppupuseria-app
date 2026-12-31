import axios from "axios";
import { leerToken } from "../auth/almacenSesion";

const URL_BASE = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({ baseURL: URL_BASE });

// Adjunta el token solo si la sesión es válida. Así una sesión vencida no rompe
// las rutas públicas del catálogo (el backend rechaza tokens inválidos aunque la ruta sea pública).
api.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const status = error.response?.status;
    const llevabaToken = Boolean(error.config?.headers?.Authorization);

    if (status === 401 && llevabaToken) {
      localStorage.removeItem("lpp_token");
      localStorage.removeItem("lpp_usuario");
      if (window.location.pathname.startsWith("/panel")) {
        const actual = window.location.pathname + window.location.search;
        window.location.replace(`/login?session=expired&from=${encodeURIComponent(actual)}`);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
