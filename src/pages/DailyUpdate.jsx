const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Upload, X, Save, ArrowLeft, CheckCircle } from 'lucide-react';

export default function DailyUpdate() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const presetProject = searchParams.get('project');

  const [projects, setProjects] = useState([]);
  const [existingUpdate, setExistingUpdate] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    project_id: presetProject || '',
    update_date: new Date().toISOString().split('T')[0],
    hours_worked: 8,
    task_performed: '',
    detailed_description: '',
    problems_faced: '',
    need_help: false,
    tomorrow_plan: '',
    completion_percentage: 0,
    screenshots: [],
    files: [],
  });

  useEffect(() => { loadProjects(); }, [user]);
  useEffect(() => {
    if (form.project_id && form.update_date && user) checkExistingUpdate();
  }, [form.project_id, form.update_date, user]);

  const loadProjects = async () => {
    if (!user) return;
    try {
      const all = await db.entities.Project.list('-created_date', 100);
      const mine = all.filter(p => {
        const ids = p.assigned_employee_ids ? p.assigned_employee_ids.split(',') : [];
        return ids.includes(user.id);
      });
      setProjects(mine);
    } catch (e) { console.error(e); }
  };

  const checkExistingUpdate = async () => {
    try {
      const existing = await db.entities.DailyWorkUpdate.filter({
        project_id: form.project_id,
        employee_id: user.id,
        update_date: form.update_date,
      });
      setExistingUpdate(existing.length > 0 ? existing[0] : null);
    } catch (e) { console.error(e); }
  };

  const handleChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleUpload = async (e, type) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const urls = [];
      for (const file of files) {
        const { file_url } = await db.integrations.Core.UploadFile({ file });
        urls.push({ name: file.name, url: file_url });
      }
      setForm(prev => ({ ...prev, [type]: [...prev[type], ...urls] }));
    } catch (e) { console.error(e); }
    finally { setUploading(false); }
  };

  const removeFile = (type, idx) => setForm(prev => ({ ...prev, [type]: prev[type].filter((_, i) => i !== idx) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const project = projects.find(p => p.id === form.project_id);
      await db.entities.DailyWorkUpdate.create({
        project_id: form.project_id,
        project_name: project?.project_name || '',
        employee_id: user.id,
        employee_name: user.full_name || user.email,
        update_date: form.update_date,
        hours_worked: form.hours_worked,
        task_performed: form.task_performed,
        detailed_description: form.detailed_description,
        problems_faced: form.problems_faced,
        need_help: form.need_help,
        tomorrow_plan: form.tomorrow_plan,
        completion_percentage: form.completion_percentage,
        screenshot_urls: JSON.stringify(form.screenshots),
        file_urls: JSON.stringify(form.files),
        status: 'Submitted',
      });
      if (form.completion_percentage > (project?.completion_percentage || 0)) {
        await db.entities.Project.update(form.project_id, { completion_percentage: form.completion_percentage, status: 'In Progress' });
      }
      await db.entities.ActivityLog.create({
        action: 'Update Submitted',
        performed_by: user?.full_name || user?.email,
        performed_by_id: user?.id,
        entity_type: 'DailyWorkUpdate',
        entity_id: form.project_id,
        details: `Submitted daily update for ${project?.project_name}`,
      });
      navigate(`/projects/${form.project_id}`);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}><ArrowLeft size={16} /></Button>
        <div>
          <h1 className="text-2xl font-bold text-[#0a3d2e]">Daily Work Update</h1>
          <p className="text-sm text-gray-500">Submit your work for today</p>
        </div>
      </div>

      {existingUpdate && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle size={20} className="text-yellow-500" />
          <p className="text-sm text-yellow-700">You already submitted an update for this project today (Status: {existingUpdate.status}).</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Project *</Label>
              <Select value={form.project_id} onValueChange={v => handleChange('project_id', v)} disabled={!!presetProject}>
                <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                <SelectContent>
                  {projects.map(p => <SelectItem key={p.id} value={p.id}>{p.project_name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Date *</Label>
              <Input type="date" value={form.update_date} onChange={e => handleChange('update_date', e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label>Hours Worked</Label>
              <Input type="number" min="0" max="24" step="0.5" value={form.hours_worked} onChange={e => handleChange('hours_worked', parseFloat(e.target.value))} />
            </div>
            <div>
              <Label>Completion Percentage</Label>
              <div className="flex items-center gap-3 pt-2">
                <input type="range" min="0" max="100" value={form.completion_percentage} onChange={e => handleChange('completion_percentage', parseInt(e.target.value))} className="flex-1 accent-[#0a3d2e]" />
                <span className="text-sm font-bold text-[#0a3d2e] w-12">{form.completion_percentage}%</span>
              </div>
            </div>
          </div>
          <div>
            <Label>Task Performed *</Label>
            <Input required value={form.task_performed} onChange={e => handleChange('task_performed', e.target.value)} placeholder="Brief summary of today's task" />
          </div>
          <div>
            <Label>Detailed Work Description</Label>
            <Textarea rows={3} value={form.detailed_description} onChange={e => handleChange('detailed_description', e.target.value)} placeholder="Describe what you did in detail..." />
          </div>
          <div>
            <Label>Problems Faced</Label>
            <Textarea rows={2} value={form.problems_faced} onChange={e => handleChange('problems_faced', e.target.value)} placeholder="Any blockers or issues..." />
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.need_help} onCheckedChange={v => handleChange('need_help', v)} />
            <Label>Need help with something?</Label>
          </div>
          <div>
            <Label>Tomorrow's Plan</Label>
            <Textarea rows={2} value={form.tomorrow_plan} onChange={e => handleChange('tomorrow_plan', e.target.value)} placeholder="What you plan to do tomorrow..." />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Attachments</h2>
          <div>
            <Label>Screenshots</Label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-3">
              <input type="file" multiple accept="image/*" onChange={e => handleUpload(e, 'screenshots')} className="w-full text-sm" disabled={uploading} />
              {form.screenshots.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.screenshots.map((f, i) => (
                    <div key={i} className="relative">
                      <img src={f.url} className="w-16 h-16 object-cover rounded" />
                      <button type="button" onClick={() => removeFile('screenshots', i)} className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center"><X size={10} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div>
            <Label>Files</Label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-3">
              <input type="file" multiple onChange={e => handleUpload(e, 'files')} className="w-full text-sm" disabled={uploading} />
              {form.files.length > 0 && (
                <div className="space-y-1 mt-2">
                  {form.files.map((f, i) => (
                    <div key={i} className="flex items-center justify-between bg-gray-50 rounded px-3 py-1.5">
                      <a href={f.url} target="_blank" className="text-sm text-blue-600 truncate">{f.name}</a>
                      <button type="button" onClick={() => removeFile('files', i)} className="text-red-400"><X size={14} /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          {uploading && <p className="text-xs text-blue-500">Uploading...</p>}
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" disabled={saving || !form.project_id || !form.task_performed || !!existingUpdate} className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90">
            <Save size={16} /> {saving ? 'Submitting...' : 'Submit Update'}
          </Button>
        </div>
      </form>
    </div>
  );
}