import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Fields from "./pages/Fields";

const Soon = ({ name }) => <p className="text-gray-500">{name} page coming soon</p>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/dashboard" element={<Soon name="Dashboard" />} />
              <Route path="/fields" element={<Fields />} />
              <Route path="/crops" element={<Soon name="Crops" />} />
              <Route path="/expenses" element={<Soon name="Expenses" />} />
              <Route path="/income" element={<Soon name="Income" />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}