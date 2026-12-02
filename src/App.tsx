
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "./store"; // ✅ type-only import
import { logout } from "./store/features/authSlice";

import AdminLayout from "./components/AdminLayout";
import Category from "./pages/category/Category";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
// import Subcategory from "./pages/Badges/badges";
import CreateForm from "./pages/addservice/Form";
import Services from "./pages/services/page";
import Announcment from "./pages/Announcment/page";
import Badges from "./pages/Badges/badges";
import Items from "./pages/Items/items";
import Oders from "./pages/Oders/oders";
import Users from "./pages/Users/users";

// import { POST, LOGOUTENDPOINT } from "./components/api";

function App() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();

  const handleLogout = async () => {
    try {
      // await POST(LOGOUTENDPOINT, {});
      localStorage.removeItem("crafty_admin_session");
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      dispatch(logout());
    }
  };

  if (!isAuthenticated) return <Login />;

  return (
    <Routes>
      <Route path="/" element={<AdminLayout onLogout={handleLogout} />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="category" element={<Category />} />
        <Route path="badges" element={<Badges />} />
        <Route path="form" element={<CreateForm />} />
        <Route path="form/:id" element={<CreateForm />} />
        <Route path="announcement" element={<Announcment />} />
        <Route path="services" element={<Services />} />
        <Route path="items" element={<Items />} />
        <Route path="oders" element={<Oders />} />
        <Route path="users" element={<Users />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function AppWrapper() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
