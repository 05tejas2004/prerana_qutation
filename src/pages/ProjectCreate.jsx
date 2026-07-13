const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import ReactQuill from 'react-quill';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Upload, X, ArrowLeft, Save } from 'lucide-react';

const CATEGORIES = [
  'Website Development', 'Mobile App', 'Android App', 'iOS App', 'Web Application',
  'Desktop Application', 'AI Project', 'Machine Learning', 'Data Science', 'ERP',
  'CRM', 'IoT', 'E-Commerce', 'Portfolio', 'Government Project', 'Education',
  'Healthcare', 'Finance', 'Real Estate', 'Property Management', 'Business Consultancy',
  'Franchise Management', 'Digital Marketing', 'Cloud Computing', 'Cyber Security',
  'Networking', 'Other'
];

const generateProjectCode = () => {
  const year = new Date().getFullYear();
  const random = Math.floor(1000 + Math.random() * 9000);
  return `PRJ-${year}-${random}`;
};

export default function ProjectCreate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    project_name: '', project_code: generateProjectCode(),
    client_name: '', client_contact: '',
    start_date: '', expected_completion_date: '',
    priority: 'Medium', status: 'Not Started',
    category: 'Website Development', custom_category: '',
    requirements_text: '', requirement_files: [],
    description: '',
    assigned_employee_ids: [], assigned_employee_names: [],
  });

  useEffect(() => { loadEmployees(); }, []);

  const loadEmployees = async () => {
    try {
      const users = await db.entities.User.list();
      const empUsers = users.filter(u => u.role === 'employee' || u.role === 'staff');
      setEmployees(empUsers);
    } catch (e) { console.error(e); }
  };

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const toggleEmployee = (emp) => {
    setForm(prev => {
      const isSelected = prev.assigned_employee_ids.includes(emp.id);
      if (isSelected) {
        return {
          ...prev,
          assigned_employee_ids: prev.assigned_employee_ids.filter(id => id !== emp.id),
          assigned_employee_names: prev.assigned_employee_names.filter(n => n !== (emp.full_name || emp.email)),
        };
      }
      return {
        ...prev,
        assigned_employee_ids: [...prev.assigned_employee_ids, emp.id],
        assigned_employee_names: [...prev.assigned_employee_names, emp.full_name || emp.email],
      };
    });
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const { file_url } = await db.integrations.Core.UploadFile({ file });
        urls.push({ name: file.name, url: file_url });
      }
      setForm(prev => ({ ...prev, requirement_files: [...prev.requirement_files, ...urls] }));
    } catch (e) { console.error(e); }
    finally { setUploading(false); }
  };

  const removeFile = (idx) => setForm(prev => ({ ...prev, requirement_files: prev.requirement_files.filter((_, i) => i !== idx) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const finalCategory = form.category === 'Other' ? form.custom_category : form.category;
      await db.entities.Project.create({
        project_name: form.project_name,
        project_code: form.project_code,
        client_name: form.client_name,
        client_contact: form.client_contact,
        start_date: form.start_date,
        expected_completion_date: form.expected_completion_date,
        priority: form.priority,
        status: form.status,
        category: finalCategory,
        requirements_text: form.requirements_text,
        requirement_files: JSON.stringify(form.requirement_files),
        description: form.description,
        assigned_employee_ids: form.assigned_employee_ids.join(','),
        assigned_employee_names: form.assigned_employee_names.join(','),
        completion_percentage: 0,
      });
      await db.entities.ActivityLog.create({
        action: 'Project Created',
        performed_by: user?.full_name || user?.email,
        performed_by_id: user?.id,
        entity_type: 'Project',
        details: `Created project ${form.project_name} (${form.project_code})`,
      });
      navigate('/projects');
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}><ArrowLeft size={16} /></Button>
        <div>
          <h1 className="text-2xl font-bold text-[#0a3d2e]">Create Project</h1>
          <p className="text-sm text-gray-500">Fill in the project details below</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Project Name *</Label>
              <Input required value={form.project_name} onChange={e => handleChange('project_name', e.target.value)} placeholder="Enter project name" />
            </div>
            <div>
              <Label>Project Code</Label>
              <Input value={form.project_code} readOnly className="bg-gray-50 font-mono" />
            </div>
            <div>
              <Label>Client Name</Label>
              <Input value={form.client_name} onChange={e => handleChange('client_name', e.target.value)} placeholder="Enter client name" />
            </div>
            <div>
              <Label>Client Contact</Label>
              <Input value={form.client_contact} onChange={e => handleChange('client_contact', e.target.value)} placeholder="Phone or email" />
            </div>
            <div>
              <Label>Start Date</Label>
              <Input type="date" value={form.start_date} onChange={e => handleChange('start_date', e.target.value)} />
            </div>
            <div>
              <Label>Expected Completion Date</Label>
              <Input type="date" value={form.expected_completion_date} onChange={e => handleChange('expected_completion_date', e.target.value)} />
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={form.priority} onValueChange={v => handleChange('priority', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Low">Low</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => handleChange('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Not Started">Not Started</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Category</Label>
              <Select value={form.category} onValueChange={v => handleChange('category', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            {form.category === 'Other' && (
              <div>
                <Label>Custom Category</Label>
                <Input value={form.custom_category} onChange={e => handleChange('custom_category', e.target.value)} placeholder="Enter custom category" />
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Project Requirements</h2>
          <div>
            <Label>Requirements Description</Label>
            <Textarea rows={4} value={form.requirements_text} onChange={e => handleChange('requirements_text', e.target.value)} placeholder="Write complete project requirements or describe uploaded documents..." />
          </div>
          <div>
            <Label>Upload Requirement Files</Label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-4">
              <input type="file" multiple onChange={handleFileUpload} className="w-full text-sm" accept=".pdf,.doc,.docx,.txt,.zip,.rar,image/*" disabled={uploading} />
              {uploading && <p className="text-xs text-blue-500 mt-2">Uploading...</p>}
              {form.requirement_files.length > 0 && (
                <div className="mt-3 space-y-1">
                  {form.requirement_files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between bg-gray-50 rounded px-3 py-1.5">
                      <a href={f.url} target="_blank" className="text-sm text-blue-600 hover:underline truncate">{f.name}</a>
                      <button type="button" onClick={() => removeFile(i)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Project Description</h2>
          <ReactQuill theme="snow" value={form.description} onChange={v => handleChange('description', v)} className="min-h-[150px]" />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Assign Employees</h2>
          {employees.length === 0 ? (
            <p className="text-sm text-gray-400">No employees found. Add users with the "employee" role to assign them.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {employees.map(emp => {
                const selected = form.assigned_employee_ids.includes(emp.id);
                return (
                  <button key={emp.id} type="button" onClick={() => toggleEmployee(emp)}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-colors text-left ${selected ? 'border-[#0a3d2e] bg-[#0a3d2e]/5' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <div className={`w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 ${selected ? 'bg-[#0a3d2e] border-[#0a3d2e]' : 'border-gray-300'}`}>
                      {selected && <span className="text-white text-xs">✓</span>}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{emp.full_name || emp.email}</p>
                      <p className="text-xs text-gray-400 capitalize">{emp.role}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/projects')}>Cancel</Button>
          <Button type="submit" disabled={saving || !form.project_name} className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90">
            <Save size={16} /> {saving ? 'Creating...' : 'Create Project'}
          </Button>
        </div>
      </form>
    </div>
  );
}