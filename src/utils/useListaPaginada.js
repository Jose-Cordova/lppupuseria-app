// Lista paginada/filtrada/ordenada en el BACKEND (la base solo devuelve la página pedida).
// Respuesta esperada: { contenido: [...], total, pagina, tamanio }
import { useCallback, useEffect, useState } from "react";

const ESPERA_BUSQUEDA_MS = 400;

const limpiarFiltrosVacios = (filtros) =>
  Object.fromEntries(
    Object.entries(filtros).filter(([, v]) => v !== null && v !== undefined && v !== ""),
  );

export const useListaPaginada = (
  pedirPagina,
  filtrosIniciales = {},
  { tamano: tamanoInicial = 10, orden: ordenInicial = "" } = {},
) => {
  const [pagina, setPagina] = useState(0);
  const [tamano, setTamanoEstado] = useState(tamanoInicial);
  const [orden, setOrdenEstado] = useState(ordenInicial);
  const [filtros, setFiltrosEstado] = useState(filtrosIniciales);
  const [textoBuscar, setTextoBuscar] = useState("");
  const [buscarAplicado, setBuscarAplicado] = useState("");
  const [version, setVersion] = useState(0);
  const [respuesta, setRespuesta] = useState({ clave: null, contenido: [], total: 0 });
  const [error, setError] = useState(null);

  // El buscador se aplica después de una pausa al escribir.
  useEffect(() => {
    const id = setTimeout(() => {
      setBuscarAplicado(textoBuscar.trim());
      setPagina(0);
    }, ESPERA_BUSQUEDA_MS);
    return () => clearTimeout(id);
  }, [textoBuscar]);

  const parametros = {
    pagina,
    tamano,
    orden: orden || undefined,
    texto: buscarAplicado || undefined,
    ...limpiarFiltrosVacios(filtros),
  };
  const clave = JSON.stringify([parametros, version]);

  useEffect(() => {
    let vigente = true; // descarta respuestas viejas si los parámetros cambiaron
    const pedido = JSON.parse(clave)[0];
    pedirPagina(pedido)
      .then((res) => {
        if (!vigente) return;
        setRespuesta({ clave, contenido: res?.contenido || [], total: res?.total || 0 });
        setError(null);
      })
      .catch((e) => {
        if (!vigente) return;
        setRespuesta({ clave, contenido: [], total: 0 });
        setError(e);
      });
    return () => {
      vigente = false;
    };
  }, [clave, pedirPagina]);

  const setFiltro = useCallback((campo, valor) => {
    setFiltrosEstado((prev) => ({ ...prev, [campo]: valor }));
    setPagina(0);
  }, []);

  const setFiltros = useCallback((cambios) => {
    setFiltrosEstado((prev) => ({ ...prev, ...cambios }));
    setPagina(0);
  }, []);

  const limpiarFiltros = useCallback(() => {
    setFiltrosEstado(filtrosIniciales);
    setTextoBuscar("");
    setBuscarAplicado("");
    setPagina(0);
    // filtrosIniciales se usa solo al limpiar; es estable en la práctica.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setOrden = useCallback((nuevo) => {
    setOrdenEstado(nuevo);
    setPagina(0);
  }, []);

  const setTamano = useCallback((nuevo) => {
    setTamanoEstado(nuevo);
    setPagina(0);
  }, []);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);

  const totalPaginas = Math.max(1, Math.ceil((respuesta.total || 0) / tamano));

  return {
    filas: respuesta.contenido,
    total: respuesta.total,
    cargando: respuesta.clave !== clave,
    error,
    filtros,
    setFiltro,
    setFiltros,
    limpiarFiltros,
    textoBuscar,
    setBuscar: setTextoBuscar,
    orden,
    setOrden,
    pagina,
    setPagina,
    tamano,
    setTamano,
    totalPaginas,
    recargar,
  };
};
