
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import {
  Search,
  Plus,
  Trash2,
  Package,
  X,
} from "lucide-react";

export default function Equipment() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isStaff = ["Admin", "Lab Assistant"].includes(user.role);
  const isAdmin = user.role === "Admin";

  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [form, setForm] = useState({
    name: "",
    assetCode: "",
    category: "",
    description: "",
    location: "",
  });

  const fetchEquipment = async () => {
    try {
      const response = await api.get("/equipment");
      setEquipment(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load equipment");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, []);

  const categories = useMemo(
    () => [...new Set(equipment.map((item) => item.category).filter(Boolean))],
    [equipment]
  );

  const filteredEquipment = useMemo(() => {
    return equipment.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        item.name?.toLowerCase().includes(query) ||
        item.assetCode?.toLowerCase().includes(query) ||
        item.location?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All" || item.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [equipment, search, statusFilter, categoryFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();

    try {
      await api.post("/equipment", form);
      toast.success("Equipment added successfully");

      setForm({
        name: "",
        assetCode: "",
        category: "",
        description: "",
        location: "",
      });

      setShowForm(false);
      fetchEquipment();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add equipment");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this equipment?")) {
      return;
    }

    try {
      await api.delete(`/equipment/${id}`);
      toast.success("Equipment deleted successfully");
      fetchEquipment();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete equipment");
    }
  };

  const handleRequest = async (item) => {
    const purpose = window.prompt(
      `Why do you need this equipment?\n${item.name}`
    );

    if (!purpose?.trim()) return;

    const defaultDate = new Date();
    defaultDate.setDate(defaultDate.getDate() + 7);

    const expectedReturnDate = window.prompt(
      "Enter expected return date (YYYY-MM-DD):",
      defaultDate.toISOString().split("T")[0]
    );

    if (!expectedReturnDate) return;

    if (
      Number.isNaN(new Date(expectedReturnDate).getTime()) ||
      new Date(expectedReturnDate) <= new Date(new Date().toDateString())
    ) {
      toast.error("Please enter a valid future return date");
      return;
    }

    try {
      await api.post("/borrow", {
        equipment: item._id,
        purpose: purpose.trim(),
        borrowDate: new Date().toISOString(),
        expectedReturnDate,
      });

      toast.success("Borrow request submitted successfully");
      fetchEquipment();
    } catch (error) {
      toast.error(error.response?.data?.message || "Request failed");
    }
  };

  const statusStyle = {
    Available: "bg-green-100 text-green-700",
    Borrowed: "bg-amber-100 text-amber-700",
    Maintenance: "bg-red-100 text-red-700",
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-cyan-600">
            ASSET MANAGEMENT
          </p>
          <h1 className="text-3xl font-bold text-slate-900 mt-2">
            Equipment Inventory
          </h1>
          <p className="text-slate-500 mt-2">
            Search, monitor and manage laboratory equipment.
          </p>
        </div>

        {isStaff && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center justify-center gap-2 bg-cyan-600 text-white px-4 py-3 rounded-lg hover:bg-cyan-700"
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Close Form" : "Add Equipment"}
          </button>
        )}
      </div>

      {showForm && isStaff && (
        <form
          onSubmit={handleCreate}
          className="bg-white border rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <h2 className="md:col-span-2 font-semibold text-lg">
            Register New Equipment
          </h2>

          {[
            ["name", "Equipment Name"],
            ["assetCode", "Asset Code"],
            ["category", "Category"],
            ["location", "Location"],
          ].map(([key, placeholder]) => (
            <input
              key={key}
              required
              placeholder={placeholder}
              value={form[key]}
              onChange={(e) =>
                setForm({ ...form, [key]: e.target.value })
              }
              className="border rounded-lg p-3 outline-none focus:ring-2 focus:ring-cyan-500"
            />
          ))}

          <textarea
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) =>
              setForm({ ...form, description: e.target.value })
            }
            className="md:col-span-2 border rounded-lg p-3 outline-none focus:ring-2 focus:ring-cyan-500"
            rows={3}
          />

          <button
            type="submit"
            className="md:col-span-2 bg-cyan-600 text-white py-3 rounded-lg hover:bg-cyan-700"
          >
            Save Equipment
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border rounded-xl p-5">
          <p className="text-sm text-slate-500">Total Equipment</p>
          <h2 className="text-2xl font-bold mt-2">{equipment.length}</h2>
        </div>
        <div className="bg-white border rounded-xl p-5">
          <p className="text-sm text-slate-500">Available</p>
          <h2 className="text-2xl font-bold text-green-600 mt-2">
            {equipment.filter((item) => item.status === "Available").length}
          </h2>
        </div>
        <div className="bg-white border rounded-xl p-5">
          <p className="text-sm text-slate-500">Under Maintenance</p>
          <h2 className="text-2xl font-bold text-red-600 mt-2">
            {equipment.filter((item) => item.status === "Maintenance").length}
          </h2>
        </div>
      </div>

      <div className="bg-white border rounded-xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, asset code or location..."
            className="w-full border rounded-lg pl-10 pr-3 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border rounded-lg px-3 py-3"
        >
          <option value="All">All Categories</option>
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border rounded-lg px-3 py-3"
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Borrowed">Borrowed</option>
          <option value="Maintenance">Maintenance</option>
        </select>
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="p-5 border-b flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Package className="text-cyan-600" size={21} />
            <h2 className="font-semibold">Equipment List</h2>
          </div>
          <span className="text-sm text-slate-500">
            {filteredEquipment.length} results
          </span>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading equipment...
          </p>
        ) : filteredEquipment.length === 0 ? (
          <p className="p-10 text-center text-slate-500">
            No matching equipment found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Equipment</th>
                  <th className="p-4">Asset Code</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredEquipment.map((item) => (
                  <tr key={item._id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-800">
                      {item.name}
                    </td>
                    <td className="p-4 text-slate-600">{item.assetCode}</td>
                    <td className="p-4 text-slate-600">{item.category}</td>
                    <td className="p-4 text-slate-600">{item.location}</td>
                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          statusStyle[item.status] || "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        {isAdmin && (
                          <button
                            onClick={() => handleDelete(item._id)}
                            title="Delete equipment"
                            className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200"
                          >
                            <Trash2 size={17} />
                          </button>
                        )}

                        {!isStaff && item.status === "Available" && (
                          <button
                            onClick={() => handleRequest(item)}
                            className="px-3 py-2 rounded-lg bg-cyan-100 text-cyan-700 hover:bg-cyan-200"
                          >
                            Request
                          </button>
                        )}

                        {!isAdmin &&
                          isStaff &&
                          <span className="text-slate-400">—</span>}
                        {!isStaff && item.status !== "Available" && (
                          <span className="text-slate-400">Unavailable</span>
                        )}
                      </div>
                    </td>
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
