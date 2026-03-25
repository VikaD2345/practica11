import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar          from "./components/Navbar";
import CatalogPage     from "./pages/CatalogPage";
import LoginPage       from "./pages/LoginPage";
import RegisterPage    from "./pages/RegisterPage";
import ProductPage     from "./pages/ProductPage";
import ProfilePage     from "./pages/ProfilePage";
import AdminUsersPage  from "./pages/AdminUsersPage";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ minHeight:"100vh", background:"#f0f4f8", fontFamily:"'Segoe UI',Tahoma,Geneva,Verdana,sans-serif" }}>
          <Navbar />
          <Routes>
            <Route path="/"              element={<CatalogPage />} />
            <Route path="/login"         element={<LoginPage />} />
            <Route path="/register"      element={<RegisterPage />} />
            <Route path="/products/:id"  element={<ProductPage />} />
            <Route path="/profile"       element={<ProfilePage />} />
            <Route path="/admin/users"   element={<AdminUsersPage />} />
          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}
