import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, Map, Sprout, Receipt, IndianRupee, User, LogOut, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/fields", label: "Fields", icon: Map },
  { to: "/crops", label: "Crops", icon: Sprout },
  { to: "/expenses", label: "Expenses", icon: Receipt },
  { to: "/income", label: "Income", icon: IndianRupee },
  { to: "/profile", label: "Profile", icon: User },
  
  
  
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen flex bg-gray-50">
      <aside className={`fixed md:static z-40 inset-y-0 left-0 w-60 bg-white border-r p-4 transition-transform ${open ? "" : "-translate-x-full"} md:translate-x-0`}>
        <h1 className="text-xl font-bold text-leaf-700 mb-6">🌾 KisanConnect</h1>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 p-2 rounded ${isActive ? "bg-leaf-100 text-leaf-700 font-semibold" : "hover:bg-gray-100"}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="bg-white border-b p-3 flex items-center justify-between">
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu"><Menu /></button>
          <span className="ml-auto mr-4 text-sm">Hello, {user.fullName.split(" ")[0]}</span>
          <button onClick={() => { logout(); nav("/login"); }} className="flex items-center gap-1 text-sm text-red-600">
            <LogOut size={16} /> Logout
          </button>
        </header>
        <main className="p-4 md:p-6"><Outlet /></main>
      </div>
    </div>
  );
}