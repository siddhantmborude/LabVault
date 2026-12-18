
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import {
  Search,
  Wrench,
  Plus,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";

export default function Maintenance() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isStaff = ["Admin", "Lab Assistant"].includes(user.role);

  const [reports, setReports] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [form, setForm] = useState({
    equipment: "",
    issue: "",
    priority: "Medium",
  });

  const fetchData = async () => {
    try {
      const [reportRes, equipmentRes] = await Promise.all([
        api.get("/maintenance"),
        api.get("/equipment"),
      ]);

      setReports(reportRes.data.data || []);
      setEquipment(equipmentRes.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const name = report.equipment?.name || "";
      const issue = report.issue || "";

      const matchesSearch =
        name.toLowerCase().includes(search.toLowerCase()) ||
        issue.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "All" || report.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [reports, search, statusFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/maintenance", form);
      toast.success("Maintenance report submitted");

      setForm({
        equipment: "",
        issue: "",
        priority: "Medium",
      });

      setShowForm(false);
      fetchData();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit report"
      );
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/maintenance/${id}`, { status });
      toast.success(`Report marked ${status}`);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    }
  };

  const statusStyle = {
    Reported: "bg-amber-100 text-amber-700",
    "In Progress": "bg-blue-100 text-blue-700",
    Resolved: "bg-green-100 text-green-700",
  };

  const priorityStyle = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-orange-100 text-orange-700",
    High: "bg-red-100 text-red-700",
  };

  const eligibleEquipment = equipment.filter(
    (item) => item.status !== "Borrowed" && item.status !== "Maintenance"
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan-600">
            EQUIPMENT CARE
          </p>
          <h1 className="text-3xl font-bold text-slate-900 mt-2">
            Maintenance
          </h1>
          <p className="text-slate-500 mt-2">
            Report issues and track equipment maintenance.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center justify-center gap-2 bg-cyan-600 text-white px-4 py-3 rounded-lg hover:bg-cyan-700"
        >
          <Plus size={18} />
          {showForm ? "Close Form" : "Report Issue"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Total Reports",
            value: reports.length,
            icon: Wrench,
          },
          {
            label: "Active Reports",
            value: reports.filter((r) => r.status !== "Resolved").length,
            icon: AlertTriangle,
          },
          {
            label: "Resolved",
            value: reports.filter((r) => r.status === "Resolved").length,
            icon: CheckCircle,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="bg-white border rounded-xl p-5">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <h2 className="text-2xl font-bold mt-2">{item.value}</h2>
                </div>
                <Icon size={25} className="text-cyan-600" />
              </div>
            </div>
          );
        })}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border rounded-xl p-6 space-y-4"
        >
          <h2 className="font-semibold text-lg">Report Equipment Issue</h2>

          <select
            required
            value={form.equipment}
            onChange={(e) =>
              setForm({ ...form, equipment: e.target.value })
            }
            className="w-full border rounded-lg p-3"
          >
            <option value="">Select Equipment</option>
            {eligibleEquipment.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} ({item.assetCode})
              </option>
            ))}
          </select>

          <textarea
            required
            minLength={5}
            placeholder="Describe the equipment issue..."
            value={form.issue}
            onChange={(e) =>
              setForm({ ...form, issue: e.target.value })
            }
            rows={4}
            className="w-full border rounded-lg p-3"
          />

          <select
            value={form.priority}
            onChange={(e) =>
              setForm({ ...form, priority: e.target.value })
            }
            className="w-full border rounded-lg p-3"
          >
            <option value="Low">Low Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="High">High Priority</option>
          </select>

          <button
            type="submit"
            disabled={eligibleEquipment.length === 0}
            className="bg-cyan-600 text-white px-6 py-3 rounded-lg hover:bg-cyan-700 disabled:opacity-50"
          >
            Submit Report
          </button>

          {eligibleEquipment.length === 0 && (
            <p className="text-sm text-red-500">
              No equipment is currently eligible for a new report.
            </p>
          )}
        </form>
      )}

      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="p-5 border-b flex flex-col md:flex-row gap-3 justify-between">
          <h2 className="font-semibold text-lg">Maintenance Reports</h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reports..."
                className="border rounded-lg pl-9 pr-3 py-2 w-full"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border rounded-lg px-3 py-2"
            >
              <option value="All">All Statuses</option>
              <option value="Reported">Reported</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading reports...
          </p>
        ) : filteredReports.length === 0 ? (
          <p className="p-10 text-center text-slate-500">
            No maintenance reports found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Equipment</th>
                  <th className="p-4">Reported By</th>
                  <th className="p-4">Issue</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  {isStaff && <th className="p-4">Action</th>}
                </tr>
              </thead>

              <tbody>
                {filteredReports.map((report) => (
                  <tr key={report._id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium">
                      {report.equipment?.name || "Deleted equipment"}
                    </td>

                    <td className="p-4 text-slate-600">
                      {report.reportedBy?.name || "Unknown"}
                    </td>

                    <td className="p-4 text-slate-600 max-w-xs">
                      {report.issue}
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        priorityStyle[report.priority] ||
                        "bg-slate-100 text-slate-600"
                      }`}>
                        {report.priority}
                      </span>
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        statusStyle[report.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}>
                        {report.status}
                      </span>
                    </td>

                    {isStaff && (
                      <td className="p-4">
                        {report.status === "Reported" && (
                          <button
                            onClick={() =>
                              updateStatus(report._id, "In Progress")
                            }
                            className="px-3 py-2 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200"
                          >
                            Start
                          </button>
                        )}

                        {report.status === "In Progress" && (
                          <button
                            onClick={() =>
                              updateStatus(report._id, "Resolved")
                            }
                            className="px-3 py-2 rounded-lg bg-green-100 text-green-700 hover:bg-green-200"
                          >
                            Resolve
                          </button>
                        )}

                        {report.status === "Resolved" && (
                          <span className="text-green-600">Completed</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
