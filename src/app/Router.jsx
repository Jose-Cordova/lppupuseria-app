import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import Login from "../auth/Login";
import CatalogoPage from "../pages/CatalogoPage";
import PanelLayout from "../layout/PanelLayout";
import PedidosPage from "../pages/pedidos/PedidosPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import ProductosPage from "../pages/productos/ProductosPage";
import InsumosPage from "../pages/insumos/InsumosPage";
import SinPermiso from "../pages/SinPermiso";
import NoEncontrado from "../pages/NoEncontrado";

function RutaPrivada({ children }) {
  const { usuario } = useAuth();
  const location = useLocation();
  if (!usuario) {
    const from = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?from=${from}`} replace />;
  }
  return children;
}

// El backend también exige ROLE_ADMIN en estas rutas; aquí solo evitamos mostrar la pantalla en vano.
function RutaAdmin({ children }) {
  const { usuario } = useAuth();
  if (usuario?.rol !== "ADMIN") return <SinPermiso />;
  return children;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<CatalogoPage />} />
      <Route path="/login" element={<Login />} />

      <Route
        path="/panel"
        element={
          <RutaPrivada>
            <PanelLayout />
          </RutaPrivada>
        }
      >
        <Route index element={<Navigate to="pedidos" replace />} />
        <Route path="pedidos" element={<PedidosPage />} />
        <Route
          path="dashboard"
          element={
            <RutaAdmin>
              <DashboardPage />
            </RutaAdmin>
          }
        />
        <Route
          path="productos"
          element={
            <RutaAdmin>
              <ProductosPage />
            </RutaAdmin>
          }
        />
        <Route
          path="insumos"
          element={
            <RutaAdmin>
              <InsumosPage />
            </RutaAdmin>
          }
        />
      </Route>

      <Route path="*" element={<NoEncontrado />} />
    </Routes>
  );
}
