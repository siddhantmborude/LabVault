
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  LayoutDashboard,
  Monitor,
  ClipboardList,
  Wrench,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  FlaskConical,
  UserCircle,
  Menu,
  X,
} from "lucide-react";

export default function MainLayout() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isStaff = ["Admin", "Lab Assistant"].includes(user.role);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Equipment", path: "/equipment", icon: Monitor },
    { name: "Requests", path: "/requests", icon: ClipboardList },
    { name: "Maintenance", path: "/maintenance", icon: Wrench },
    ...(isStaff
      ? [{ name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined }]
      : []),
    ...(user.role === "Admin"
      ? [{ name: "Settings", path: "/settings", icon: Settings }]
      : []),
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    navigate("/login", { replace: true });
  };

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen bg-slate-100">
      {sidebarOpen && (
        <button
          aria-label="Close navigation overlay"
          onClick={closeSidebar}
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transform transition-transform duration-200 md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-6 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FlaskConical size={30} className="text-cyan-400" />
            <h1 className="text-2xl font-bold">LabVault</h1>
          </div>
          <button
            onClick={closeSidebar}
            className="md:hidden text-slate-300"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        <p className="text-slate-400 text-xs px-6 py-3">
          Laboratory Management System
        </p>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                    isActive
                      ? "bg-cyan-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`
                }
              >
                <Icon size={19} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center gap-3 mb-4">
            <UserCircle size={35} className="text-cyan-400" />
            <div className="min-w-0">
              <p className="font-semibold truncate">{user.name || "User"}</p>
              <p className="text-xs text-slate-400">{user.role || "Member"}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-red-400 hover:bg-slate-800"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      <div className="md:ml-64 min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden text-slate-700"
              aria-label="Open menu"
            >
              <Menu size={23} />
            </button>
            <h2 className="font-semibold text-slate-700">
              Laboratory Management
            </h2>
          </div>

          <span className="text-xs sm:text-sm text-slate-500">
            {user.role} Workspace
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
