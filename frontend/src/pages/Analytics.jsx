
import { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  ResponsiveContainer,
} from "recharts";
import api from "../services/api";
import toast from "react-hot-toast";

const COLORS = ["#06b6d4", "#f59e0b", "#ef4444", "#22c55e"];

export default function Analytics() {
  const [data, setData] = useState({
    equipment: [],
    requests: [],
    maintenance: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [equipmentRes, requestsRes, maintenanceRes] =
          await Promise.all([
            api.get("/equipment"),
            api.get("/borrow"),
            api.get("/maintenance"),
          ]);

        setData({
          equipment: equipmentRes.data.data || [],
          requests: requestsRes.data.data || [],
          maintenance: maintenanceRes.data.data || [],
        });
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load analytics"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) return <p className="p-6">Loading analytics...</p>;

  const equipmentStats = ["Available", "Borrowed", "Maintenance"].map(
    (status) => ({
      name: status,
      value: data.equipment.filter((item) => item.status === status).length,
    })
  );

  const requestStats = ["Pending", "Approved", "Rejected", "Returned"].map(
    (status) => ({
      name: status,
      value: data.requests.filter((item) => item.status === status).length,
    })
  );

  const maintenanceStats = ["Low", "Medium", "High"].map((priority) => ({
    name: priority,
    value: data.maintenance.filter((item) => item.priority === priority).length,
  }));

  const totalEquipment = data.equipment.length;
  const totalRequests = data.requests.length;
  const totalMaintenance = data.maintenance.length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Analytics</h1>
        <p className="text-slate-500 mt-1">
          Overview of laboratory operations.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          ["Total Equipment", totalEquipment],
          ["Total Requests", totalRequests],
          ["Maintenance Reports", totalMaintenance],
        ].map(([label, value]) => (
          <div key={label} className="bg-white border rounded-xl p-5">
            <p className="text-slate-500">{label}</p>
            <h2 className="text-3xl font-bold mt-2">{value}</h2>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-5">
          <h2 className="font-semibold text-lg mb-4">Equipment by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={equipmentStats}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={95}
                label
              >
                {equipmentStats.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border rounded-xl p-5">
          <h2 className="font-semibold text-lg mb-4">Borrow Requests</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={requestStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#06b6d4" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white border rounded-xl p-5 lg:col-span-2">
          <h2 className="font-semibold text-lg mb-4">
            Maintenance by Priority
          </h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={maintenanceStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
