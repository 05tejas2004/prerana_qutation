const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Users, Plus, Search, Edit2, Trash2, Ban, CheckCircle, Phone, Mail, Building2, Briefcase, Calendar, Star, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

const DEPARTMENTS = ["Engineering", "Sales", "Marketing", "Operations", "Finance", "HR", "Design", "Support", "Management"];
const ROLES = ["Employee", "Senior Employee", "Team Lead", "Manager", "Department Head", "Intern"];
const STATUSES = ["Active", "Suspended", "Inactive"];

export default function EmployeeManagement() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const blankForm = { full_name: "", email: "", phone: "", photo_url: "", department: "Engineering", designation: "", role: "Employee", manager: "", joining_date: "", skills: "", experience_years: 0, salary: 0, status: "Active", employee_id: "" };
  const [form, setForm] = useState(blankForm);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [emps, depts] = await Promise.all([
        db.entities.Employee.list("-created_date", 200).catch(() => []),
        db.entities.Department.list().catch(() => []),
      ]);
      setEmployees(emps);
      setDepartments(depts);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await db.integrations.Core.UploadFile({ file });
      set("photo_url", file_url);
    } catch { toast.error("Upload failed"); }
    finally { setUploading(false); }
  };

  const openCreate = () => { setForm(blankForm); setEditing(null); setShowForm(true); };
  const openEdit = (emp) => { setForm(emp); setEditing(emp); setShowForm(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.designation) { toast.error("Name and designation required"); return; }
    setSubmitting(true);
    try {
      const empId = form.employee_id || `EMP-${String(employees.length + 1).padStart(4, "0")}`;
      const payload = { ...form, employee_id: empId };
      if (editing) {
        await db.entities.Employee.update(editing.id, payload);
        toast.success("Employee updated");
      } else {
        await db.entities.Employee.create(payload);
        toast.success("Employee created");
      }
      setShowForm(false);
      loadData();
    } catch (err) { toast.error("Failed to save"); }
    finally { setSubmitting(false); }
  };

  const updateStatus = async (id, status) => {
    try {
      await db.entities.Employee.update(id, { status });
      setEmployees((prev) => prev.map((e) => e.id === id ? { ...e, status } : e));
      toast.success(`Employee ${status}`);
    } catch { toast.error("Failed"); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this employee?")) return;
    try {
      await db.entities.Employee.delete(id);
      setEmployees((prev) => prev.filter((e) => e.id !== id));
      toast.success("Employee deleted");
    } catch { toast.error("Failed"); }
  };

  const filtered = employees.filter((e) => {
    const ms = !search || e.full_name?.toLowerCase().includes(search.toLowerCase()) || e.email?.toLowerCase().includes(search.toLowerCase()) || e.employee_id?.toLowerCase().includes(search.toLowerCase());
    const md = filterDept === "All" || e.department === filterDept;
    const mst = filterStatus === "All" || e.status === filterStatus;
    return ms && md && mst;
  });

  const stats = {
    total: employees.length,
    active: employees.filter((e) => e.status === "Active").length,
    suspended: employees.filter((e) => e.status === "Suspended").length,
    onLeave: employees.filter((e) => e.attendance_status === "On Leave").length,
  };

  if (loading) return <div className="p-8 text-center text-gray-400">Loading employees...</div>;

  return (
    <div className="animate-fade-in">
      <div className="bg-gradient-to-r from-[#0a3d2e] to-[#0d4f3c] px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-heading text-2xl font-bold text-white">Employee Management</h1>
            <p className="text-sm text-white/60 mt-1">Manage your workforce — create, assign, track performance</p>
          </div>
          <Button onClick={openCreate} className="bg-[#c9a227] hover:bg-[#b8931f]"><Plus size={16} /> Add Employee</Button>
        </div>
      </div>

      <div className="px-4 md:px-6 py-6 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Total Employees" value={stats.total} icon={Users} color="bg-blue-50 text-blue-600" />
          <StatCard label="Active" value={stats.active} icon={CheckCircle} color="bg-green-50 text-green-600" />
          <StatCard label="Suspended" value={stats.suspended} icon={Ban} color="bg-red-50 text-red-600" />
          <StatCard label="On Leave" value={stats.onLeave} icon={Calendar} color="bg-amber-50 text-amber-600" />
        </div>

        {/* Filters */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, email, or ID..." className="pl-9" />
          </div>
          <Select value={filterDept} onValueChange={setFilterDept}>
            <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Departments</SelectItem>
              {DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[140px]"><SelectValue /></SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              <SelectItem value="All">All Statuses</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Employee grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-12 text-center">
            <Users size={40} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No employees found</p>
            <Button onClick={openCreate} className="mt-3 bg-[#0a3d2e] hover:bg-[#0d4f3c]"><Plus size={14} /> Add your first employee</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((emp) => (
              <div key={emp.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all">
                <div className="flex items-start gap-3">
                  {emp.photo_url ? (
                    <img src={emp.photo_url} alt={emp.full_name} className="w-14 h-14 rounded-xl object-cover" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-[#0a3d2e]/10 flex items-center justify-center text-lg font-bold text-[#0a3d2e]">
                      {emp.full_name?.charAt(0)?.toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 truncate">{emp.full_name}</p>
                    <p className="text-xs text-gray-400">{emp.employee_id}</p>
                    <p className="text-sm text-gray-600 mt-0.5">{emp.designation}</p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${emp.status === "Active" ? "bg-green-100 text-green-700" : emp.status === "Suspended" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-600"}`}>{emp.status}</span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-gray-500">
                  <div className="flex items-center gap-1.5"><Building2 size={10} /> {emp.department}</div>
                  {emp.email && <div className="flex items-center gap-1.5"><Mail size={10} /> <span className="truncate">{emp.email}</span></div>}
                  {emp.phone && <div className="flex items-center gap-1.5"><Phone size={10} /> {emp.phone}</div>}
                  {emp.joining_date && <div className="flex items-center gap-1.5"><Calendar size={10} /> Joined {emp.joining_date}</div>}
                  {emp.performance_score > 0 && (
                    <div className="flex items-center gap-1.5"><Star size={10} className="text-amber-400 fill-amber-400" /> Performance: {emp.performance_score}/100</div>
                  )}
                </div>

                <div className="flex items-center gap-1 mt-3 pt-3 border-t border-gray-50">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(emp)} className="h-8 text-gray-500 hover:text-[#0a3d2e]"><Edit2 size={12} /> Edit</Button>
                  {emp.status === "Active" ? (
                    <Button size="sm" variant="ghost" onClick={() => updateStatus(emp.id, "Suspended")} className="h-8 text-amber-600 hover:bg-amber-50"><Ban size={12} /> Suspend</Button>
                  ) : (
                    <Button size="sm" variant="ghost" onClick={() => updateStatus(emp.id, "Active")} className="h-8 text-green-600 hover:bg-green-50"><CheckCircle size={12} /> Activate</Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => handleDelete(emp.id)} className="h-8 text-red-500 hover:bg-red-50"><Trash2 size={12} /></Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Employee" : "Add New Employee"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Photo */}
            <div className="flex items-center gap-4">
              {form.photo_url ? (
                <div className="relative">
                  <img src={form.photo_url} alt="Employee" className="w-20 h-20 rounded-xl object-cover" />
                  <button type="button" onClick={() => set("photo_url", "")} className="absolute -top-1 -right-1 bg-black/60 text-white rounded-full p-0.5"><X size={10} /></button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-20 h-20 border-2 border-dashed border-gray-200 rounded-xl cursor-pointer hover:border-[#c9a227]">
                  {uploading ? <Loader2 size={18} className="animate-spin text-gray-400" /> : <Upload size={18} className="text-gray-400" />}
                  <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} disabled={uploading} />
                </label>
              )}
              <div className="text-xs text-gray-400">Upload employee photo</div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div><Label>Full Name *</Label><Input value={form.full_name} onChange={(e) => set("full_name", e.target.value)} required /></div>
              <div><Label>Employee ID</Label><Input value={form.employee_id} onChange={(e) => set("employee_id", e.target.value)} placeholder="Auto-generated" /></div>
              <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} /></div>
              <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => set("phone", e.target.value)} /></div>
              <div><Label>Department *</Label>
                <Select value={form.department} onValueChange={(v) => set("department", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Designation *</Label><Input value={form.designation} onChange={(e) => set("designation", e.target.value)} required /></div>
              <div><Label>Role</Label>
                <Select value={form.role} onValueChange={(v) => set("role", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Manager</Label><Input value={form.manager} onChange={(e) => set("manager", e.target.value)} /></div>
              <div><Label>Joining Date</Label><Input type="date" value={form.joining_date} onChange={(e) => set("joining_date", e.target.value)} /></div>
              <div><Label>Experience (Years)</Label><Input type="number" min="0" value={form.experience_years} onChange={(e) => set("experience_years", parseFloat(e.target.value) || 0)} /></div>
              <div><Label>Salary (₹)</Label><Input type="number" min="0" value={form.salary} onChange={(e) => set("salary", parseFloat(e.target.value) || 0)} /></div>
              <div><Label>Status</Label>
                <Select value={form.status} onValueChange={(v) => set("status", v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Skills (comma-separated)</Label><Input value={form.skills} onChange={(e) => set("skills", e.target.value)} placeholder="React, Node.js, Project Management" /></div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" disabled={submitting} className="bg-[#0a3d2e] hover:bg-[#0d4f3c]">
                {submitting ? <Loader2 size={16} className="animate-spin" /> : editing ? "Update" : "Create"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
      <div className={`w-8 h-8 ${color} rounded-lg flex items-center justify-center mb-2`}><Icon size={16} /></div>
      <p className="text-lg font-bold text-gray-800">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}