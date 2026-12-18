
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import toast from "react-hot-toast";
import { LockKeyhole, Mail, User, FlaskConical } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      if (isRegister) {
        await api.post("/auth/register", form);
        toast.success("Account created! Please sign in.");
        setIsRegister(false);
        setForm({ name: "", email: form.email, password: "" });
        return;
      }

      const response = await api.post("/auth/login", {
        email: form.email,
        password: form.password,
      });

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      toast.success("Login successful!");
      navigate("/");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <FlaskConical size={42} className="text-cyan-600" />
          </div>

          <h1 className="text-3xl font-bold text-slate-900">
            LabVault
          </h1>

          <p className="text-slate-500 mt-2">
            Laboratory Management System
          </p>

          <h2 className="text-xl font-semibold mt-6">
            {isRegister ? "Create Account" : "Welcome Back"}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {isRegister && (
            <div className="flex items-center border rounded-lg px-3">
              <User size={18} className="text-slate-400" />
              <input
                type="text"
                required
                placeholder="Full Name"
                className="w-full p-3 outline-none"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
              />
            </div>
          )}

          <div className="flex items-center border rounded-lg px-3">
            <Mail size={18} className="text-slate-400" />
            <input
              type="email"
              required
              placeholder="Email Address"
              className="w-full p-3 outline-none"
              value={form.email}
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          <div className="flex items-center border rounded-lg px-3">
            <LockKeyhole size={18} className="text-slate-400" />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password"
              className="w-full p-3 outline-none"
              value={form.password}
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : isRegister
              ? "Create Account"
              : "Sign In"}
          </button>
        </form>

        <p className="text-center text-sm text-slate-500 mt-6">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}{" "}
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-cyan-600 font-semibold hover:underline"
          >
            {isRegister ? "Sign In" : "Register"}
          </button>
        </p>
      </div>
    </div>
  );
}
