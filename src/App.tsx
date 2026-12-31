
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Spin } from "antd";
import { useSelector, useDispatch } from "react-redux";
import type { RootState, AppDispatch } from "./store"; // ✅ type-only import
import { login, logout } from "./store/features/authSlice";
import { supabase } from './supabaseClient';
import { isAllowedAdmin } from "./utils/isAllowedAdmin";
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
import OrderDetails from "./pages/Oders/OrderDetails";
import Users from "./pages/Users/users";

// import { POST, LOGOUTENDPOINT } from "./components/api";

function App() {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const [authChecking, setAuthChecking] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const syncSession = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!isMounted) return;

        if (data.session?.access_token && isAllowedAdmin(data.session.user?.email)) {
          dispatch(login(data.session.access_token));
        } else {
          if (data.session) {
            await supabase.auth.signOut();
          }
          dispatch(logout());
        }
      } catch (error) {
        console.error("Failed to verify auth session:", error);
        if (isMounted) dispatch(logout());
      } finally {
        if (isMounted) setAuthChecking(false);
      }
    };

    syncSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.access_token && isAllowedAdmin(session.user?.email)) {
        dispatch(login(session.access_token));
      } else {
        dispatch(logout());
        if (session) {
          // Defer signOut outside Supabase's auth state lock callback to avoid deadlocks
          setTimeout(() => {
            void supabase.auth.signOut();
          }, 0);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [dispatch]);

  const handleLogout = async () => {
    try {
      // await POST(LOGOUTENDPOINT, {});
      await supabase.auth.signOut();
      localStorage.removeItem("crafty_admin_session");
    } catch (error) {
      console.error("Logout failed", error);
    } finally {
      dispatch(logout());
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spin size="large" />
      </div>
    );
  }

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
        <Route path="hampers" element={<Services />} />
        <Route path="items" element={<Items />} />
        <Route path="oders" element={<Oders />} />
        <Route path="orders" element={<Oders />} />
        <Route path="orders/:id" element={<OrderDetails />} />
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
