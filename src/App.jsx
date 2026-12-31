import { AuthProvider } from "./auth/AuthContext";
import { ToastProvider } from "./components/ui/ToastProvider";
import AppRouter from "./app/Router";

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </AuthProvider>
  );
}
