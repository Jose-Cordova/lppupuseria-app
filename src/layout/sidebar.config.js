// Elementos del menú lateral del panel según el rol.
export const NAVEGACION = [
  { a: "/panel/dashboard", etiqueta: "Dashboard", icono: "dashboard", soloAdmin: true },
  { a: "/panel/pedidos", etiqueta: "Pedidos", icono: "pedidos", soloAdmin: false },
  { a: "/panel/productos", etiqueta: "Productos", icono: "productos", soloAdmin: true },
  { a: "/panel/insumos", etiqueta: "Insumos", icono: "insumos", soloAdmin: true },
];

export const itemsParaRol = (rol) =>
  NAVEGACION.filter((item) => !item.soloAdmin || rol === "ADMIN");
