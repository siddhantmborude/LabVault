
import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import {
  Search,
  Users,
  ShieldCheck,
  GraduationCap,
  UserCog,
  Trash2,
} from "lucide-react";

export default function Settings() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchUsers = async () => {
    try {
      const response = await api.get("/users");
      setUsers(response.data.data || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const query = search.toLowerCase();

      const matchesSearch =
        user.name?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query);

      const matchesRole =
        roleFilter === "All" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const updateRole = async (id, role) => {
    try {
      await api.put(`/users/${id}/role`, { role });
      toast.success("User role updated");
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update role");
    }
  };

  const deleteUser = async (user) => {
    if (user._id === currentUser.id || user._id === currentUser._id) {
      toast.error("You cannot delete your own account");
      return;
    }

    if (!window.confirm(`Delete account belonging to ${user.name}?`)) {
      return;
    }

    try {
      await api.delete(`/users/${user._id}`);
      toast.success("User deleted successfully");
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete user");
    }
  };

  const stats = [
    {
      label: "Total Users",
      value: users.length,
      icon: Users,
      color: "text-cyan-600",
    },
    {
      label: "Administrators",
      value: users.filter((u) => u.role === "Admin").length,
      icon: ShieldCheck,
      color: "text-purple-600",
    },
    {
      label: "Lab Assistants",
      value: users.filter((u) => u.role === "Lab Assistant").length,
      icon: UserCog,
      color: "text-blue-600",
    },
    {
      label: "Students",
      value: users.filter((u) => u.role === "Student").length,
      icon: GraduationCap,
      color: "text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-cyan-600">
          ADMINISTRATION
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mt-2">
          User Management
        </h1>
        <p className="text-slate-500 mt-2">
          Manage accounts, permissions and user roles.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.label} className="bg-white border rounded-xl p-5">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-slate-500">{item.label}</p>
                  <h2 className="text-2xl font-bold mt-2">{item.value}</h2>
                </div>
                <Icon size={25} className={item.color} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="p-5 border-b space-y-4">
          <h2 className="font-semibold text-lg">Registered Accounts</h2>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email..."
                className="w-full border rounded-lg pl-10 pr-3 py-3"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="border rounded-lg px-3 py-3"
            >
              <option value="All">All Roles</option>
              <option value="Admin">Admin</option>
              <option value="Lab Assistant">Lab Assistant</option>
              <option value="Student">Student</option>
            </select>
          </div>
        </div>

        {loading ? (
          <p className="p-8 text-center text-slate-500">
            Loading users...
          </p>
        ) : filteredUsers.length === 0 ? (
          <p className="p-10 text-center text-slate-500">
            No users found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-800">
                      {user.name}
                      {(user._id === currentUser.id ||
                        user._id === currentUser._id) && (
                        <span className="ml-2 text-xs text-cyan-600">
                          You
                        </span>
                      )}
                    </td>

                    <td className="p-4 text-slate-600">{user.email}</td>

                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full text-xs bg-slate-100 text-slate-700">
                        {user.role}
                      </span>
                    </td>

                    <td className="p-4 text-slate-600">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <select
                          value={user.role}
                          disabled={
                            user._id === currentUser.id ||
                            user._id === currentUser._id
                          }
                          onChange={(e) =>
                            updateRole(user._id, e.target.value)
                          }
                          className="border rounded-lg p-2 text-sm disabled:opacity-50"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Lab Assistant">Lab Assistant</option>
                          <option value="Student">Student</option>
                        </select>

                        <button
                          onClick={() => deleteUser(user)}
                          disabled={
                            user._id === currentUser.id ||
                            user._id === currentUser._id
                          }
                          title="Delete user"
                          className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 disabled:opacity-30"
                        >
                          <Trash2 size={17} />
                        </button>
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
