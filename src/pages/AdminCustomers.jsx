const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import {
  Search, Users, Phone, Mail, Shield, UserCheck, X, ChevronRight,
  Building2, FileText, CreditCard, Briefcase
} from "lucide-react";

const ROLE_BADGES = {
  super_admin: "bg-red-50 text-red-700", admin: "bg-purple-50 text-purple-700",
  staff: "bg-blue-50 text-blue-700", property_buyer: "bg-cyan-50 text-cyan-700",
  property_seller: "bg-orange-50 text-orange-700", franchise_applicant: "bg-violet-50 text-violet-700",
  consultancy_client: "bg-green-50 text-green-700", customer: "bg-gray-50 text-gray-600",
};

export default function AdminCustomers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [selected, setSelected] = useState(null);
  const [userStats, setUserStats] = useState({});

  const load = () => {
    setLoading(true);
    db.entities.User.list("-created_date", 200).then(data => {
      setUsers(data);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  // Load activity for selected user
  useEffect(() => {
    if (!selected) return;
    Promise.all([
      db.entities.Quotation.filter({ created_by_id: selected.id }).catch(() => []),
      db.entities.ServiceRequest.filter({ created_by_id: selected.id }).catch(() => []),
      db.entities.Payment.filter({ created_by_id: selected.id }).catch(() => []),
    ]).then(([quotes, services, payments]) => {
      setUserStats({ quotes: quotes.length, services: services.length, payments: payments.length, totalPaid: payments.filter(p => p.status === "Completed").reduce((s, p) => s + (p.amount || 0), 0) });
    });
  }, [selected]);

  const roles = ["All", ...Array.from(new Set(users.map(u => u.role || "customer")))];
  const filtered = users.filter(u => {
    const matchRole = filterRole === "All" || (u.role || "customer") === filterRole;
    const matchSearch = !search || (u.full_name || "").toLowerCase().includes(search.toLowerCase()) || (u.email || "").toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <h1 className="font-heading text-2xl font-bold text-white">👥 Customer Management</h1>
        <p className="text-sm text-white/60 mt-0.5">View and manage all registered users</p>
      </div>

      <div className="px-4 md:px-6 py-6 max-w-7xl mx-auto">
        {/* Search & filter */}
        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white" />
          </div>
          <select value={filterRole} onChange={e => setFilterRole(e.target.value)} className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white focus:outline-none">
            {roles.map(r => <option key={r}>{r}</option>)}
          </select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {[
            { label: "Total Users", value: users.length, icon: Users, color: "bg-indigo-50 text-indigo-600" },
            { label: "Admins", value: users.filter(u => ["super_admin", "admin"].includes(u.role)).length, icon: Shield, color: "bg-red-50 text-red-600" },
            { label: "Staff", value: users.filter(u => u.role === "staff").length, icon: UserCheck, color: "bg-blue-50 text-blue-600" },
            { label: "Customers", value: users.filter(u => !["super_admin", "admin", "staff"].includes(u.role)).length, icon: Users, color: "bg-green-50 text-green-600" },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
              <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center`}><s.icon size={18} /></div>
              <div><p className="text-lg font-bold text-gray-800">{loading ? "—" : s.value}</p><p className="text-xs text-gray-500">{s.label}</p></div>
            </div>
          ))}
        </div>

        {/* Users table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-400">Loading users...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center text-gray-400">
              <Users size={40} className="mx-auto mb-3 text-gray-200" />
              <p>No users found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left">Name</th>
                    <th className="px-4 py-3 text-left">Email</th>
                    <th className="px-4 py-3 text-left">Role</th>
                    <th className="px-4 py-3 text-left">Joined</th>
                    <th className="px-4 py-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-[#0a3d2e]/10 flex items-center justify-center text-xs font-bold text-[#0a3d2e]">{(u.full_name || u.email || "U").charAt(0).toUpperCase()}</div>
                          <span className="font-medium text-gray-700">{u.full_name || "—"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500">{u.email}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_BADGES[u.role] || ROLE_BADGES.customer}`}>{u.role || "customer"}</span></td>
                      <td className="px-4 py-3 text-xs text-gray-500">{u.created_date ? new Date(u.created_date).toLocaleDateString("en-IN") : "—"}</td>
                      <td className="px-4 py-3 text-center">
                        <button onClick={() => setSelected(u)} className="p-1.5 rounded-lg hover:bg-blue-50 text-[#0a3d2e]" title="View Details"><ChevronRight size={15} /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* User detail modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-bold text-gray-800">User Details</h2>
              <button onClick={() => setSelected(null)} className="text-gray-400"><X size={20} /></button>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-2xl bg-[#0a3d2e]/10 flex items-center justify-center text-xl font-bold text-[#0a3d2e]">{(selected.full_name || selected.email || "U").charAt(0).toUpperCase()}</div>
              <div>
                <p className="font-semibold text-gray-800">{selected.full_name || "—"}</p>
                <p className="text-sm text-gray-500">{selected.email}</p>
                <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_BADGES[selected.role] || ROLE_BADGES.customer}`}>{selected.role || "customer"}</span>
              </div>
            </div>

            {/* Activity stats */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-gray-50 rounded-xl p-3 text-center"><FileText size={16} className="mx-auto text-gray-400 mb-1" /><p className="text-lg font-bold text-gray-800">{userStats.quotes || 0}</p><p className="text-xs text-gray-500">Quotations</p></div>
              <div className="bg-gray-50 rounded-xl p-3 text-center"><Briefcase size={16} className="mx-auto text-gray-400 mb-1" /><p className="text-lg font-bold text-gray-800">{userStats.services || 0}</p><p className="text-xs text-gray-500">Applications</p></div>
              <div className="bg-gray-50 rounded-xl p-3 text-center"><CreditCard size={16} className="mx-auto text-gray-400 mb-1" /><p className="text-lg font-bold text-gray-800">{userStats.payments || 0}</p><p className="text-xs text-gray-500">Payments</p></div>
              <div className="bg-gray-50 rounded-xl p-3 text-center"><CreditCard size={16} className="mx-auto text-gray-400 mb-1" /><p className="text-sm font-bold text-[#0a3d2e]">₹{(userStats.totalPaid || 0).toLocaleString("en-IN")}</p><p className="text-xs text-gray-500">Total Paid</p></div>
            </div>

            <div className="text-xs text-gray-400 mb-4">
              <p>Joined: {selected.created_date ? new Date(selected.created_date).toLocaleDateString("en-IN") : "—"}</p>
              <p>User ID: {selected.id}</p>
            </div>

            {/* Note: Role management is handled through Base44's invite system */}
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-gray-600 mb-4">
              ℹ️ To manage user roles or reset passwords, use the Base44 dashboard's user management section. Invite new staff/admin users via Settings.
            </div>

            <button onClick={() => setSelected(null)} className="w-full py-2.5 bg-[#0a3d2e] text-white rounded-xl font-medium text-sm hover:bg-[#072e22]">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}