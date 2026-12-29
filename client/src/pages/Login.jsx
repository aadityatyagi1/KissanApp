import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../api/axios";

export default function Login() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { login } = useAuth();
  const nav = useNavigate();
  const [error, setError] = useState("");

  const onSubmit = async (data) => {
    try { setError(""); await login(data); nav("/dashboard"); }
    catch (e) { setError(errMsg(e)); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-leaf-50 p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-sm bg-white p-6 rounded-xl shadow space-y-4">
        <h1 className="text-2xl font-bold text-leaf-700">KisanConnect</h1>
        <p className="text-sm text-gray-600">Login to your account</p>
        {error && <div role="alert" className="bg-red-50 text-red-700 p-2 rounded text-sm">{error}</div>}

        <div>
          <label htmlFor="email" className="block text-sm font-medium">Email</label>
          <input id="email" type="email" className="w-full border rounded p-2"
            {...register("email", { required: "Email is required" })} />
          {errors.email && <p className="text-red-600 text-xs">{errors.email.message}</p>}
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium">Password</label>
          <input id="password" type="password" className="w-full border rounded p-2"
            {...register("password", { required: "Password is required" })} />
          {errors.password && <p className="text-red-600 text-xs">{errors.password.message}</p>}
        </div>
        <button disabled={isSubmitting} className="w-full bg-leaf-600 hover:bg-leaf-700 text-white p-2 rounded disabled:opacity-50">
          {isSubmitting ? "Please wait..." : "Login"}
        </button>
        <p className="text-sm text-center">New here? <Link className="text-leaf-600 underline" to="/register">Create account</Link></p>
      </form>
    </div>
  );
}