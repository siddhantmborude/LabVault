
import { useEffect, useState } from "react";
import api from "../services/api";
import toast from "react-hot-toast";
import { Check, X, RotateCcw, ClipboardList } from "lucide-react";

export default function Requests() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const isStaff = ["Admin", "Lab Assistant"].includes(user.role);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState("");

  const fetchRequests = async () => {
    try {
      const response = await api.get("/borrow");
      setRequests(response.data.data || []);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load requests"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateRequest = async (id, action) => {
    try {
      setProcessing(`${id}-${action}`);

      await api.put(`/borrow/${id}/${action}`);

      toast.success(
        action === "approve"
          ? "Request approved"
          : action === "reject"
          ? "Request rejected"
          : "Equipment returned"
      );

      await fetchRequests();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Action failed"
      );
    } finally {
      setProcessing("");
    }
  };

  const statusStyle = {
    Pending: "bg-amber-100 text-amber-700",
    Approved: "bg-blue-100 text-blue-700",
    Rejected: "bg-red-100 text-red-700",
    Returned: "bg-green-100 text-green-700",
  };

  if (loading) {
    return <p className="text-slate-500">Loading requests...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-cyan-600">
          BORROWING MANAGEMENT
        </p>
        <h1 className="text-3xl font-bold text-slate-900 mt-2">
          Borrow Requests
        </h1>
        <p className="text-slate-500 mt-2">
          {isStaff
            ? "Review and manage laboratory equipment requests."
            : "Track the status of your equipment requests."}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: "Total Requests",
            value: requests.length,
          },
          {
            label: "Pending",
            value: requests.filter((r) => r.status === "Pending").length,
          },
          {
            label: "Approved",
            value: requests.filter((r) => r.status === "Approved").length,
          },
        ].map((item) => (
          <div key={item.label} className="bg-white border rounded-xl p-5">
            <p className="text-sm text-slate-500">{item.label}</p>
            <h2 className="text-2xl font-bold mt-2">{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="bg-white border rounded-xl overflow-hidden">
        <div className="p-5 border-b flex items-center gap-3">
          <ClipboardList className="text-cyan-600" size={22} />
          <h2 className="font-semibold text-lg">Request History</h2>
        </div>

        {requests.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList
              size={40}
              className="mx-auto text-slate-300 mb-3"
            />
            <p className="font-medium text-slate-600">
              No borrowing requests found
            </p>
            <p className="text-sm text-slate-400 mt-1">
              Requests will appear here when submitted.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Equipment</th>
                  <th className="p-4">Requested By</th>
                  <th className="p-4">Purpose</th>
                  <th className="p-4">Return Date</th>
                  <th className="p-4">Status</th>
                  {isStaff && <th className="p-4">Actions</th>}
                </tr>
              </thead>

              <tbody>
                {requests.map((request) => (
                  <tr key={request._id} className="border-t hover:bg-slate-50">
                    <td className="p-4 font-medium text-slate-800">
                      {request.equipment?.name || "Deleted equipment"}
                    </td>

                    <td className="p-4 text-slate-600">
                      {request.student?.name || "Unknown"}
                    </td>

                    <td className="p-4 text-slate-600 max-w-xs">
                      {request.purpose}
                    </td>

                    <td className="p-4 text-slate-600">
                      {request.expectedReturnDate
                        ? new Date(request.expectedReturnDate).toLocaleDateString()
                        : "—"}
                    </td>

                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        statusStyle[request.status] ||
                        "bg-slate-100 text-slate-600"
                      }`}>
                        {request.status}
                      </span>
                    </td>

                    {isStaff && (
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {request.status === "Pending" && (
                            <>
                              <button
                                disabled={!!processing}
                                onClick={() => updateRequest(request._id, "approve")}
                                title="Approve"
                                className="p-2 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-50"
                              >
                                <Check size={17} />
                              </button>

                              <button
                                disabled={!!processing}
                                onClick={() => updateRequest(request._id, "reject")}
                                title="Reject"
                                className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-50"
                              >
                                <X size={17} />
                              </button>
                            </>
                          )}

                          {request.status === "Approved" && (
                            <button
                              disabled={!!processing}
                              onClick={() => updateRequest(request._id, "return")}
                              title="Mark Returned"
                              className="flex items-center gap-2 px-3 py-2 rounded-lg bg-cyan-100 text-cyan-700 hover:bg-cyan-200 disabled:opacity-50"
                            >
                              <RotateCcw size={15} />
                              Return
                            </button>
                          )}

                          {["Rejected", "Returned"].includes(request.status) && (
                            <span className="text-slate-400">No actions</span>
                          )}
                        </div>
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
