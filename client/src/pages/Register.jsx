import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../api/axios";

const Field = ({ label, id, error, children }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium">{label}</label>
    {children}
    {error && <p className="text-red-600 text-xs">{error.message}</p>}
  </div>
);

export default function Register() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm();
  const { register: signup } = useAuth();
  const nav = useNavigate();
  const [error, setError] = useState("");

  const onSubmit = async (data) => {
    try {
      setError("");
      if (!data.phone) delete data.phone;
      await signup(data);
      nav("/dashboard");
    } catch (e) { setError(errMsg(e)); }
  };

  const input = "w-full border rounded p-2";
  return (
    <div className="min-h-screen flex items-center justify-center bg-leaf-50 p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-md bg-white p-6 rounded-xl shadow space-y-3">
        <h1 className="text-2xl font-bold text-leaf-700">Create account</h1>
        {error && <div role="alert" className="bg-red-50 text-red-700 p-2 rounded text-sm">{error}</div>}

        <Field label="Full name" id="fullName" error={errors.fullName}>
          <input id="fullName" className={input} {...register("fullName", { required: "Name is required", minLength: { value: 2, message: "Too short" } })} />
        </Field>
        <Field label="Email" id="email" error={errors.email}>
          <input id="email" type="email" className={input} {...register("email", { required: "Email is required" })} />
        </Field>
        <Field label="Mobile number (optional)" id="phone" error={errors.phone}>
          <input id="phone" className={input} {...register("phone", { pattern: { value: /^[6-9]\d{9}$/, message: "Enter 10 digit number" } })} />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="State" id="state"><input id="state" className={input} {...register("state")} /></Field>
          <Field label="District" id="district"><input id="district" className={input} {...register("district")} /></Field>
        </div>
        <Field label="Password" id="password" error={errors.password}>
          <input id="password" type="password" className={input}
            {...register("password", { required: "Password is required", minLength: { value: 8, message: "At least 8 characters" } })} />
        </Field>
        <button disabled={isSubmitting} className="w-full bg-leaf-600 hover:bg-leaf-700 text-white p-2 rounded disabled:opacity-50">
          {isSubmitting ? "Please wait..." : "Register"}
        </button>
        <p className="text-sm text-center">Already registered? <Link className="text-leaf-600 underline" to="/login">Login</Link></p>
      </form>
    </div>
  );
}