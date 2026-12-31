import { useCallback, useEffect, useMemo, useState } from "react";
import { redondear2 } from "../utils/formato";

const CLAVE = "lpp_carrito";
const MAX_CANTIDAD = 99;

const leerInicial = () => {
  try {
    const crudo = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    if (!Array.isArray(crudo)) return [];
    return crudo.filter(
      (it) =>
        it &&
        typeof it.productoId === "number" &&
        Number(it.cantidad) > 0 &&
        Array.isArray(it.quitar) &&
        Array.isArray(it.agregar),
    );
  } catch {
    return [];
  }
};

export function useCarrito() {
  const [items, setItems] = useState(leerInicial);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(items));
    } catch {
      // Sin almacenamiento disponible: el carrito vive solo en memoria.
    }
  }, [items]);

  const agregar = useCallback((nuevo) => {
    setItems((prev) => {
      const existe = prev.find((it) => it.clave === nuevo.clave);
      if (existe) {
        return prev.map((it) => {
          if (it.clave !== nuevo.clave) return it;
          const cantidad = Math.min(MAX_CANTIDAD, it.cantidad + nuevo.cantidad);
          return { ...it, cantidad, subtotal: redondear2(it.precioUnitario * cantidad) };
        });
      }
      return [...prev, nuevo];
    });
  }, []);

  const cambiarCantidad = useCallback((clave, cantidad) => {
    const n = Math.max(1, Math.min(MAX_CANTIDAD, Math.trunc(Number(cantidad) || 1)));
    setItems((prev) =>
      prev.map((it) =>
        it.clave === clave
          ? { ...it, cantidad: n, subtotal: redondear2(it.precioUnitario * n) }
          : it,
      ),
    );
  }, []);

  const quitar = useCallback((clave) => {
    setItems((prev) => prev.filter((it) => it.clave !== clave));
  }, []);

  const limpiar = useCallback(() => setItems([]), []);

  const { cantidadTotal, total } = useMemo(
    () => ({
      cantidadTotal: items.reduce((suma, it) => suma + it.cantidad, 0),
      total: redondear2(items.reduce((suma, it) => suma + it.subtotal, 0)),
    }),
    [items],
  );

  return { items, cantidadTotal, total, agregar, cambiarCantidad, quitar, limpiar };
}
