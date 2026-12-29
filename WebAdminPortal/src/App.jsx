import { Navigate, Route, Routes } from "react-router-dom";

import AdminDashboard from "./admin/AdminDashboard";
import AdminLogin from "./admin/AdminLogin";
import { getAdminSession } from "./admin/adminApi";
import "./App.css";

function App() {
  const session = getAdminSession();

  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route path="/dashboard/*" element={<AdminDashboard />} />
      <Route
        path="/"
        element={<Navigate to={session?.token ? "/dashboard" : "/login"} replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;