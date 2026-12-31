// Sesión en localStorage: token JWT + datos básicos del usuario devueltos por el login.
import { jwtDecode } from "jwt-decode";

const CLAVE_TOKEN = "lpp_token";
const CLAVE_USUARIO = "lpp_usuario";

export const limpiarSesion = () => {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);
};

// Devuelve el token solo si existe y no está vencido (según el claim exp).
export const leerToken = () => {
  const token = localStorage.getItem(CLAVE_TOKEN);
  if (!token) return null;
  try {
    const { exp } = jwtDecode(token);
    if (exp && exp * 1000 <= Date.now()) {
      limpiarSesion();
      return null;
    }
    return token;
  } catch {
    limpiarSesion();
    return null;
  }
};

export const guardarSesion = (token, usuario) => {
  localStorage.setItem(CLAVE_TOKEN, token);
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
};

export const leerUsuario = () => {
  if (!leerToken()) return null;
  try {
    const usuario = JSON.parse(localStorage.getItem(CLAVE_USUARIO) || "null");
    if (!usuario?.email || !usuario?.rol) {
      limpiarSesion();
      return null;
    }
    return usuario;
  } catch {
    limpiarSesion();
    return null;
  }
};
