import { useCallback, useMemo, useState } from "react";
import { guardarSesion, leerUsuario, limpiarSesion } from "./almacenSesion";
import { AuthContext } from "./contextoAuth";
import { login as loginApi } from "../services/authService";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => leerUsuario());

  const login = useCallback(async (email, password) => {
    const respuesta = await loginApi({ email: email.trim(), password });
    const datos = {
      email: respuesta.email,
      nombre: respuesta.nombre,
      rol: respuesta.rol,
    };
    guardarSesion(respuesta.token, datos);
    setUsuario(datos);
    return datos;
  }, []);

  const logout = useCallback(() => {
    limpiarSesion();
    setUsuario(null);
  }, []);

  const valor = useMemo(
    () => ({ usuario, esAdmin: usuario?.rol === "ADMIN", login, logout }),
    [usuario, login, logout],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
