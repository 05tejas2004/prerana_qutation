const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import { Bell, Menu, X, Home, LogOut, ChevronRight, Building2, Handshake, Briefcase, Lightbulb, Factory, Globe, Package, FileCheck, Gauge, FileText, Truck } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import PreranaAIChatbot from "@/components/PreranaAIChatbot";
import WelcomePopup from "@/components/WelcomePopup";

const LOGO = "https://media.db.com/images/public/6a36d41a370703b11da4f0dd/70954fb7b_Gemini_Generated_Image_x1m853x1m853x1m81.png";

const SERVICE_LINKS = [
{ label: "Property Hub", path: "/properties", icon: Building2 },
{ label: "Franchise Connect", path: "/franchises", icon: Handshake },
{ label: "Prerana Solutions", path: "/solutions", icon: Briefcase },
{ label: "Business Consultancy", path: "/consultation", icon: Lightbulb },
{ label: "MSME Services", path: "/msme", icon: Factory },
{ label: "Import & Export", path: "/import-export", icon: Globe },
{ label: "Raw Material Marketplace", path: "/marketplace", icon: Package },
{ label: "Registrations", path: "/registrations", icon: FileCheck },
{ label: "Assessments", path: "/assessments", icon: Gauge },
{ label: "Resume Builder", path: "/resume-builder", icon: FileText },
{ label: "Career Services", path: "/career", icon: Briefcase },
{ label: "CargoLink", path: "/cargo", icon: Truck }];

const ADMIN_ROLES = ["super_admin", "admin", "staff"];

export default function UserLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const isAdmin = user && ADMIN_ROLES.includes(user.role);

  const handleLogout = () => {logout();};
  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#f6f7f9]">
      <header className="sticky top-0 z-40 flex items-stretch shadow-md">
        {/* Left — dark green panel with logo */}
        <div className="flex items-center bg-[#0B4636] px-3 md:px-5 h-20 shrink-0">
          <Link to="/welcome" className="flex items-center">
            <img src={LOGO} alt="Prerana One — One Platform. Unlimited Opportunities." className="h-16 w-auto rounded-lg bg-white p-1.5 object-contain shadow-sm" />
          </Link>
        </div>

        {/* Right — white panel with nav + user */}
        <div className="flex-1 flex items-center justify-end gap-1 bg-white border-l-2 border-[#0B4636] h-20 px-4 md:px-6">
          <nav className="hidden md:flex items-center gap-1">
            <Link to="/dashboard" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive("/dashboard") ? "text-[#0B4636] font-bold" : "text-[#0B4636]/70 hover:text-[#0B4636]"}`}>Dashboard</Link>
            <Link to="/welcome" className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${isActive("/welcome") ? "text-[#0B4636] font-bold" : "text-[#0B4636]/70 hover:text-[#0B4636]"}`}>Services</Link>
            {isAdmin && <Link to="/admin" className="px-3 py-2 rounded-lg text-sm font-medium text-[#C5A059] hover:bg-[#C5A059]/10">Admin</Link>}
            <Link to="/notifications" className="px-3 py-2 rounded-lg text-sm font-medium text-[#0B4636]/70 hover:text-[#0B4636] relative">
              Notifications
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#C5A059]" />
            </Link>
            <div className="w-px h-6 bg-[#0B4636]/15 mx-2" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#0B4636] border-2 border-[#C5A059] flex items-center justify-center text-sm font-bold text-white">{user?.full_name?.charAt(0) || user?.email?.charAt(0) || "U"}</div>
              <button onClick={handleLogout} className="px-2 py-1 rounded-lg text-sm font-medium text-[#0B4636] hover:bg-[#0B4636]/5" title="Logout">Logout</button>
            </div>
          </nav>

          <button onClick={() => setMenuOpen(true)} className="md:hidden p-2 text-[#0B4636]"><Menu size={22} /></button>
        </div>
      </header>

      {menuOpen &&
      <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-0 h-full w-72 bg-white shadow-xl flex flex-col animate-slide-in overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <span className="font-heading font-bold text-gray-800">Menu</span>
              <button onClick={() => setMenuOpen(false)} className="text-gray-400"><X size={20} /></button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50"><Home size={16} /> My Dashboard</Link>
              <Link to="/welcome" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50"><ChevronRight size={16} /> All Services</Link>
              {isAdmin && <Link to="/admin" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-[#c9a227] hover:bg-amber-50">Admin Dashboard</Link>}
              <div className="pt-3 mt-3 border-t border-gray-100">
                <p className="px-3 mb-1 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">Services</p>
                {SERVICE_LINKS.map((s) =>
              <Link key={s.path} to={s.path} onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-gray-600 hover:bg-gray-50">
                    <s.icon size={15} className="text-[#0a3d2e]" /> {s.label}
                  </Link>
              )}
              </div>
              <Link to="/notifications" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-gray-700 hover:bg-gray-50"><Bell size={16} /> Notifications</Link>
              <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm text-red-500 hover:bg-red-50"><LogOut size={16} /> Logout</button>
            </nav>
          </div>
        </div>
      }

      <Outlet />
      <PreranaAIChatbot />
      <WelcomePopup />
    </div>);

}