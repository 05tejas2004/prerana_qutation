const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState } from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import {
  Home, FileText, Users, UserCheck, CreditCard, FolderOpen, CalendarDays,
  BarChart3, Bell, Settings, Shield, Menu, X, Lightbulb, Building2,
  Handshake, Briefcase, Factory, Globe, Package, FileCheck, Gauge,
  ChevronDown, ClipboardList, UserCog, ScrollText, LayoutDashboard,
  Database, Zap, LogOut, FolderKanban, Truck } from
"lucide-react";
import { useAuth } from "@/lib/AuthContext";
import GlobalSearch from "@/components/GlobalSearch";
import { Search } from "lucide-react";

const LOGO = "https://media.db.com/images/public/6a36d41a370703b11da4f0dd/70954fb7b_Gemini_Generated_Image_x1m853x1m853x1m81.png";

const NAV_GROUPS = [
{
  section: "Overview",
  items: [
  { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
  { label: "Analytics", path: "/analytics", icon: BarChart3 }]

},
{
  section: "Organization",
  collapsible: true,
  defaultOpen: true,
  items: [
  { label: "Employees", path: "/admin/employees", icon: Users },
  { label: "Customers", path: "/admin/customers", icon: Users },
  { label: "Staff", path: "/admin/customers", icon: UserCog },
  { label: "Roles", path: "/settings", icon: Shield }]

},
{
  section: "Applications",
  collapsible: true,
  defaultOpen: true,
  items: [
  { label: "All Applications", path: "/admin/applications", icon: ClipboardList },
  { label: "Property Requests", path: "/admin/applications", icon: Building2 },
  { label: "Franchise Apps", path: "/admin/applications", icon: Handshake },
  { label: "Consultancy", path: "/consultancy", icon: Lightbulb }]

},
{
  section: "Services",
  collapsible: true,
  defaultOpen: false,
  items: [
  { label: "Property Hub", path: "/properties", icon: Building2 },
  { label: "Franchise Connect", path: "/franchises", icon: Handshake },
  { label: "Prerana Solutions", path: "/solutions", icon: Briefcase },
  { label: "MSME Services", path: "/msme", icon: Factory },
  { label: "Import & Export", path: "/import-export", icon: Globe },
  { label: "Registrations", path: "/registrations", icon: FileCheck },
  { label: "Assessments", path: "/assessments", icon: Gauge },
  { label: "Resume Builder", path: "/resume-builder", icon: FileText },
  { label: "Career Services", path: "/career", icon: Briefcase }]

},
{
  section: "Marketplace",
  collapsible: true,
  defaultOpen: false,
  items: [
  { label: "Raw Materials", path: "/marketplace", icon: Package },
  { label: "Suppliers", path: "/admin/customers", icon: Users }]

},
{
  section: "CargoLink",
  collapsible: true,
  defaultOpen: false,
  items: [
  { label: "Cargo Dashboard", path: "/cargo", icon: Package },
  { label: "Book Transport", path: "/cargo/book", icon: Package },
  { label: "Find Loads", path: "/cargo/find-loads", icon: Package },
  { label: "My Bookings", path: "/cargo/my-bookings", icon: Package },
  { label: "My Vehicles", path: "/cargo/my-vehicles", icon: Package },
  { label: "Transporters", path: "/cargo/transporters", icon: Package },
  { label: "Live Tracking", path: "/cargo/tracking", icon: Package },
  { label: "Messages", path: "/cargo/messages", icon: Package },
  { label: "Payments", path: "/cargo/payments", icon: Package },
  { label: "Ratings", path: "/cargo/ratings", icon: Package },
  { label: "Share Your Load", path: "/cargo/share-home", icon: Truck },
  { label: "Browse Loads", path: "/cargo/browse-loads", icon: Truck },
  { label: "Owner Dashboard", path: "/cargo/load-owner", icon: Truck },
  { label: "My Bookings", path: "/cargo/load-customer", icon: Truck }]
},
{
  section: "Project Management",
  collapsible: true,
  defaultOpen: true,
  items: [
  { label: "All Projects", path: "/projects", icon: FolderKanban },
  { label: "My Projects", path: "/my-projects", icon: Briefcase },
  { label: "Daily Update", path: "/daily-update", icon: ClipboardList }]
},
{
  section: "Business",
  items: [
  { label: "Quotations", path: "/quotations", icon: FileText },
  { label: "CRM Leads", path: "/crm", icon: Users },
  { label: "Payments", path: "/payments", icon: CreditCard },
  { label: "Appointments", path: "/appointments", icon: CalendarDays },
  { label: "Documents", path: "/documents", icon: FolderOpen }]

},
{
  section: "System",
  collapsible: true,
  defaultOpen: false,
  items: [
  { label: "Notifications", path: "/notifications", icon: Bell },
  { label: "Settings", path: "/settings", icon: Settings },
  { label: "Price Catalog", path: "/admin/catalog", icon: Shield },
  { label: "Audit Logs", path: "/settings", icon: ScrollText }]

}];

function NavContent({ location, onNavigate }) {
  const { user, logout } = useAuth();
  const [openGroups, setOpenGroups] = useState(
    Object.fromEntries(NAV_GROUPS.filter((g) => g.defaultOpen).map((g) => [g.section, true]))
  );

  const toggleGroup = (section) => setOpenGroups((p) => ({ ...p, [section]: !p[section] }));
  const isActive = (path) => location.pathname === path || path !== "/admin" && location.pathname.startsWith(path);

  return (
    <>
      <div className="px-4 py-4 border-b border-white/10">
        <Link to="/admin" onClick={onNavigate} className="block">
          <img src="https://media.db.com/images/public/6a36d41a370703b11da4f0dd/8c0bb6c34_ChatGPTImageJul4202610_44_34PM.png" alt="Prerana One — One Platform. Unlimited Opportunities." className="h-24 w-full object-contain bg-white p-2 shadow-lg rounded-[10111px] opacity-95" />
        </Link>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-3 overflow-y-auto scrollbar-thin">
        {NAV_GROUPS.map((group) => {
          const isOpen = !group.collapsible || openGroups[group.section];
          return (
            <div key={group.section}>
              {group.collapsible ?
              <button onClick={() => toggleGroup(group.section)} className="flex items-center justify-between w-full px-3 mb-1.5 text-[10px] font-semibold text-white/30 uppercase tracking-widest hover:text-white/50">
                  <span>{group.section}</span>
                  <ChevronDown size={12} className={`transition-transform ${isOpen ? "" : "-rotate-90"}`} />
                </button> :

              <p className="px-3 mb-1.5 text-[10px] font-semibold text-white/30 uppercase tracking-widest">{group.section}</p>
              }
              {isOpen &&
              <div className="space-y-0.5">
                  {group.items.map((item) => {
                  const active = isActive(item.path);
                  return (
                    <Link key={item.label} to={item.path} onClick={onNavigate}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200 ${active ? "bg-white/10 text-white font-medium border-l-2 border-[#c9a227] pl-[10px]" : "text-white/55 hover:bg-white/5 hover:text-white"}`}>
                        <item.icon size={16} className={active ? "text-[#c9a227]" : ""} />
                        {item.label}
                      </Link>);

                })}
                </div>
              }
            </div>);

        })}
      </nav>

      <div className="px-5 py-3 border-t border-white/10">
        <Link to="/admin/profile" onClick={onNavigate} className="flex items-center gap-2 text-xs text-white/40 hover:text-white mb-2"><UserCog size={12} /> My Profile</Link>
        <Link to="/welcome" className="flex items-center gap-2 text-xs text-white/40 hover:text-white mb-2"><Home size={12} /> Customer View</Link>
        <button onClick={() => logout()} className="flex items-center gap-2 text-xs text-white/40 hover:text-red-400"><LogOut size={12} /> Logout</button>
        <p className="text-[10px] text-white/20 mt-2">© 2026 Prerana One</p>
      </div>
    </>);

}

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#f6f7f9] flex">
      <aside className="no-print hidden lg:flex flex-col w-64 bg-[#0a3d2e] fixed h-screen z-40">
        <NavContent location={location} />
      </aside>

      {mobileOpen &&
      <div className="no-print lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-72 bg-[#0a3d2e] flex flex-col animate-slide-in">
            <button onClick={() => setMobileOpen(false)} className="absolute right-3 top-4 text-white/60 hover:text-white"><X size={20} /></button>
            <NavContent location={location} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      }

      <div className="flex-1 lg:ml-64 min-w-0">
        <div className="no-print sticky top-0 z-30 bg-[#0a3d2e] text-white px-4 py-3 flex items-center justify-between shadow-md">
          <div className="flex items-center gap-2">
            <button onClick={() => setMobileOpen(true)} className="p-1 lg:hidden"><Menu size={22} /></button>
            <button onClick={() => setSearchOpen(true)} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-lg px-3 py-1.5 text-sm text-white/60 transition-colors w-full max-w-xs">
              <Search size={14} />
              <span className="text-xs">Search projects, quotations, properties...</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <img src={LOGO} alt="Prerana One" className="h-10 w-auto rounded-lg bg-white p-1 hidden lg:block" />
            <Link to="/notifications" className="relative p-1.5 hover:bg-white/10 rounded-lg"><Bell size={18} /></Link>
          </div>
        </div>
        <Outlet />
      </div>
      {searchOpen && <GlobalSearch onClose={() => setSearchOpen(false)} />}
    </div>);

}