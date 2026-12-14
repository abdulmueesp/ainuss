// @ts-nocheck
import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { menuData } from "../components/menuData";
import { MdLogout } from "react-icons/md";
import { FiMenu } from "react-icons/fi";
import logo1 from "../assets/logoc.PNG"
import { Modal, message } from "antd";

interface AdminLayoutProps {
  onLogout: () => Promise<void>;
}

const X = ({ className, style }: any) => (
  <span className={className} style={style}>
    ✗
  </span>
);

const AdminLayout = ({ onLogout }: AdminLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("category");
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const primaryColor = "#35D18B";

  useEffect(() => {
    const current = menuData.find((item) => item.path === location.pathname);
    if (current) setActiveMenu(current.id);
  }, [location.pathname]);

  const handleMenuClick = (item: any) => {
    setActiveMenu(item.id);
    setSidebarOpen(false);
    navigate(item.path);
  };

  const handleLogoutClick = () => {
    setLogoutModalVisible(true);
  };

  const confirmLogout = async () => {
    setLogoutLoading(true);
    try {
      await onLogout();
      message.success("Logout successfully");
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      message.error("Logout failed");
    } finally {
      setLogoutLoading(false);
      setLogoutModalVisible(false);
    }
  };

  const cancelLogout = () => {
    setLogoutModalVisible(false);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Modal
        title="Confirm Logout"
        open={logoutModalVisible}
        onOk={confirmLogout}
        onCancel={cancelLogout}
        confirmLoading={logoutLoading}
        okText="Logout"
        cancelText="Cancel"
        okButtonProps={{ danger: true }}
      >
        <p>Are you sure you want to log out?</p>
      </Modal>
      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 transform ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 transition duration-200 ease-in-out lg:static lg:inset-0 z-30`}
      >
        <div className="flex flex-col w-64 bg-white shadow-2xl h-full">
          {/* Header */}
          <div className="flex items-center justify-between lg:justify-center  h-16 px-6 border-b border-gray-200 ">
            <img
              src={logo1}
              alt="PMN4 Logo"
              className="h-[60px] object-contain"
            />

            {/* Close Sidebar on Mobile */}
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Menu */}
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <nav className="space-y-2">
              {menuData.map((item) => {
                const Icon = item.icon;
                const isActive = activeMenu === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleMenuClick(item)}
                    className={`flex items-center w-full px-4 py-3 text-left rounded-lg transition duration-200 text-sm ${
                      isActive
                        ? "text-white"
                        : "text-gray-600 hover:bg-[#35D18B]/15 hover:text-[#1c9c63]"
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: primaryColor }
                        : undefined
                    }
                  >
                    <Icon
                      className={`w-5 h-5 mr-3 ${isActive ? "text-white" : primaryColor
                        }`}
                    />
                    <span className="font-local2">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Logout */}
          <div className="flex justify-center items-center p-3 border-t border-gray-200 flex-shrink-0">
            <button
              onClick={handleLogoutClick}
              className="flex items-center gap-1 w-full px-4 py-3 text-gray-700 hover:bg-red-50 rounded-lg text-sm"
            >
              <MdLogout size={20} color="red" />
              <span className="text-red-500 font-bold">Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Top Bar */}
        <div className="lg:hidden flex items-center h-14 bg-white shadow px-4">
          <button onClick={() => setSidebarOpen(true)}>
            <FiMenu size={28} className="text-gray-700" />
          </button>
          <img src={logo1} className="h-5 lg:h-8 ml-3" />
        </div>

        <main className="flex-1 overflow-auto px-3 py-3 bg-white">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
