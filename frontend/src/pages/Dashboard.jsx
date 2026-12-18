
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Monitor,
  CheckCircle,
  ClipboardList,
  Wrench,
  Users,
  ArrowRight,
  Package,
} from "lucide-react";
import api from "../services/api";
import toast from "react-hot-toast";

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isStaff = ["Admin", "Lab Assistant"].includes(user.role);

  const [stats, setStats] = useState({});
  const [equipment, setEquipment] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [equipmentRes, requestRes] = await Promise.all([
          api.get("/equipment"),
          api.get("/borrow"),
        ]);

        const items = equipmentRes.data.data || [];
        const borrowRequests = requestRes.data.data || [];

        setEquipment(items);
        setRequests(borrowRequests);

        if (isStaff) {
          const response = await api.get("/dashboard/stats");
          setStats(response.data.data);
        } else {
          setStats({
            totalEquipment: items.length,
            availableEquipment: items.filter(
              (item) => item.status === "Available"
            ).length,
            borrowedEquipment: items.filter(
              (item) => item.status === "Borrowed"
            ).length,
            maintenanceEquipment: items.filter(
              (item) => item.status === "Maintenance"
            ).length,
            pendingRequests: borrowRequests.filter(
              (item) => item.status === "Pending"
            ).length,
          });
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load dashboard"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const cards = [
    {
      label: "Total Equipment",
      value: stats.totalEquipment || 0,
      icon: Monitor,
      color: "bg-cyan-100 text-cyan-700",
    },
    {
      label: "Available",
      value: stats.availableEquipment || 0,
      icon: CheckCircle,
      color: "bg-green-100 text-green-700",
    },
    {
      label: "Borrowed",
      value: stats.borrowedEquipment || 0,
      icon: ClipboardList,
      color: "bg-amber-100 text-amber-700",
    },
    {
      label: "Maintenance",
      value: stats.maintenanceEquipment || 0,
      icon: Wrench,
      color: "bg-red-100 text-red-700",
    },
    {
      label: "Pending Requests",
      value: stats.pendingRequests || 0,
      icon: Package,
      color: "bg-purple-100 text-purple-700",
    },
    ...(isStaff
      ? [{
          label: "Registered Users",
          value: stats.totalUsers || 0,
          icon: Users,
          color: "bg-blue-100 text-blue-700",
        }]
      : []),
  ];

  const quickActions = [
    { label: "View Equipment", path: "/equipment" },
    { label: "Borrow Requests", path: "/requests" },
    { label: "Maintenance", path: "/maintenance" },
    ...(user.role === "Admin"
      ? [{ label: "Manage Users", path: "/settings" }]
      : []),
  ];

  if (loading) {
    return <p className="p-6 text-slate-500">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm text-cyan-600 font-semibold">
          LABORATORY MANAGEMENT
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mt-2">
          Welcome, {user.name || "User"}!
        </h1>
        <p className="text-slate-500 mt-2">
          Here's an overview of your laboratory operations.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="bg-white border rounded-xl p-5 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-slate-500 text-sm">{card.label}</p>
                  <h2 className="text-3xl font-bold text-slate-900 mt-3">
                    {card.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-xl ${card.color}`}>
                  <Icon size={24} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border rounded-xl p-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="text-lg font-semibold">Recently Added Equipment</h2>
            <Link
              to="/equipment"
              className="text-cyan-600 text-sm font-medium flex items-center gap-1"
            >
              View All <ArrowRight size={16} />
            </Link>
          </div>

          <div className="space-y-4">
            {equipment.slice(0, 5).map((item) => (
              <div
                key={item._id}
                className="flex justify-between items-center border-b pb-3 last:border-0"
              >
                <div>
                  <p className="font-medium text-slate-800">{item.name}</p>
                  <p className="text-sm text-slate-500">
                    {item.assetCode} · {item.location}
                  </p>
                </div>

                <span className={`text-xs px-3 py-1 rounded-full ${
                  item.status === "Available"
                    ? "bg-green-100 text-green-700"
                    : item.status === "Borrowed"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-red-100 text-red-700"
                }`}>
                  {item.status}
                </span>
              </div>
            ))}

            {equipment.length === 0 && (
              <p className="text-slate-500 text-sm">
                No equipment registered yet.
              </p>
            )}
          </div>
        </div>

        <div className="bg-white border rounded-xl p-6">
          <h2 className="text-lg font-semibold mb-5">Quick Actions</h2>

          <div className="space-y-3">
            {quickActions.map((action) => (
              <Link
                key={action.path}
                to={action.path}
                className="flex justify-between items-center p-3 rounded-lg bg-slate-50 hover:bg-cyan-50 transition"
              >
                <span className="text-sm font-medium text-slate-700">
                  {action.label}
                </span>
                <ArrowRight size={17} className="text-cyan-600" />
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-xl p-6 text-white">
        <p className="text-cyan-400 text-sm font-semibold">LABVAULT WORKSPACE</p>
        <h2 className="text-xl font-bold mt-2">
          Laboratory operations, simplified.
        </h2>
        <p className="text-slate-300 text-sm mt-2">
          Manage assets, track borrowing activity and monitor equipment
          maintenance from one place.
        </p>
      </div>
    </div>
  );
}
