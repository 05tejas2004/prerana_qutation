const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Clock, CheckCircle, XCircle, FileText, Download, Edit } from 'lucide-react';
import { Link } from 'react-router-dom';

const PRIORITY_COLORS = { Low: 'bg-blue-100 text-blue-700', Medium: 'bg-yellow-100 text-yellow-700', High: 'bg-orange-100 text-orange-700', Critical: 'bg-red-100 text-red-700' };
const STATUS_COLORS = { 'Not Started': 'bg-gray-100 text-gray-700', 'In Progress': 'bg-blue-100 text-blue-700', 'On Hold': 'bg-yellow-100 text-yellow-700', 'Completed': 'bg-green-100 text-green-700', 'Cancelled': 'bg-red-100 text-red-700' };
const REVIEW_COLORS = { 'Approved': 'bg-green-100 text-green-700', 'Rejected': 'bg-red-100 text-red-700', 'Changes Requested': 'bg-yellow-100 text-yellow-700', 'Submitted': 'bg-blue-100 text-blue-700' };

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, [id]);

  const loadData = async () => {
    try {
      const proj = await db.entities.Project.get(id);
      setProject(proj);
      const allUpdates = await db.entities.DailyWorkUpdate.filter({ project_id: id }, '-update_date', 100);
      setUpdates(allUpdates);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const calcCompletion = () => {
    const approved = updates.filter(u => u.status === 'Approved');
    if (!approved.length) return project?.completion_percentage || 0;
    const sum = approved.reduce((acc, u) => acc + (u.completion_percentage || 0), 0);
    return Math.round(sum / approved.length);
  };

  const handleReview = async (updateId, status) => {
    let comment = '';
    if (status === 'Changes Requested' || status === 'Rejected') {
      comment = prompt(`Comment for ${status}:`) || '';
      if (status === 'Rejected' && !comment) return;
    }
    try {
      await db.entities.DailyWorkUpdate.update(updateId, { status, admin_comment: comment });
      await db.entities.ActivityLog.create({
        action: `Update ${status}`,
        performed_by: user?.full_name || user?.email,
        performed_by_id: user?.id,
        entity_type: 'DailyWorkUpdate',
        entity_id: updateId,
        details: `Marked update as ${status}`,
      });
      await loadData();
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading...</div></div>;
  if (!project) return <div className="p-6 text-center text-gray-400">Project not found</div>;

  const completion = calcCompletion();
  let requirementFiles = [];
  try { requirementFiles = project.requirement_files ? JSON.parse(project.requirement_files) : []; } catch(e) {}
  const assignedNames = project.assigned_employee_names ? project.assigned_employee_names.split(',') : [];
  const daysLeft = project.expected_completion_date ? Math.ceil((new Date(project.expected_completion_date) - new Date()) / (1000 * 60 * 60 * 24)) : null;
  const canReview = user?.role === 'super_admin' || user?.role === 'admin';

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={() => navigate('/projects')}><ArrowLeft size={16} /></Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#0a3d2e]">{project.project_name}</h1>
          <p className="text-sm text-gray-400 font-mono">{project.project_code}</p>
        </div>
        <Link to={`/daily-update?project=${project.id}`}>
          <Button className="bg-[#0a3d2e] hover:bg-[#0a3d2e]/90"><FileText size={16} /> Daily Update</Button>
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800">Project Progress</h2>
          <span className="text-3xl font-bold text-[#0a3d2e]">{completion}%</span>
        </div>
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#0a3d2e] to-[#c9a227] rounded-full transition-all" style={{ width: `${completion}%` }} />
        </div>
        <div className="flex items-center gap-3 mt-3 text-sm flex-wrap">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[project.status] || ''}`}>{project.status}</span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[project.priority] || ''}`}>{project.priority}</span>
          {daysLeft !== null && (
            <span className={`text-xs flex items-center gap-1 ${daysLeft < 0 ? 'text-red-500' : daysLeft < 7 ? 'text-orange-500' : 'text-gray-500'}`}>
              <Clock size={12} /> {daysLeft > 0 ? `${daysLeft} days left` : 'Overdue'}
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Project Information</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Client:</span><span className="font-medium">{project.client_name || '-'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Contact:</span><span className="font-medium">{project.client_contact || '-'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Category:</span><span className="font-medium">{project.category}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Start Date:</span><span className="font-medium">{project.start_date || '-'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Deadline:</span><span className="font-medium">{project.expected_completion_date || '-'}</span></div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 space-y-3">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Assigned Employees</h2>
          {assignedNames.length === 0 ? (
            <p className="text-sm text-gray-400">No employees assigned</p>
          ) : (
            <div className="space-y-2">
              {assignedNames.map((name, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#0a3d2e] text-white flex items-center justify-center text-xs font-bold">{name.charAt(0)}</div>
                  <span className="text-sm text-gray-700">{name}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {project.description && (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-3">Description</h2>
          <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: project.description }} />
        </div>
      )}

      {(project.requirements_text || requirementFiles.length > 0) && (
        <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-800 border-b pb-2">Requirements</h2>
          {project.requirements_text && <p className="text-sm text-gray-600 whitespace-pre-wrap">{project.requirements_text}</p>}
          {requirementFiles.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-gray-400 uppercase">Attached Files</p>
              {requirementFiles.map((f, i) => (
                <a key={i} href={f.url} target="_blank" className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 border border-gray-100">
                  <FileText size={16} className="text-[#0a3d2e]" />
                  <span className="text-sm text-blue-600 hover:underline flex-1">{f.name}</span>
                  <Download size={14} className="text-gray-400" />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Daily Updates</h2>
        {updates.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">No updates submitted yet</p>
        ) : (
          <div className="space-y-3">
            {updates.map(u => {
              let screenshots = [], files = [];
              try { screenshots = u.screenshot_urls ? JSON.parse(u.screenshot_urls) : []; } catch(e) {}
              try { files = u.file_urls ? JSON.parse(u.file_urls) : []; } catch(e) {}
              return (
                <div key={u.id} className="border border-gray-100 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-[#0a3d2e] text-white flex items-center justify-center text-xs font-bold">{u.employee_name?.charAt(0)}</div>
                      <span className="text-sm font-medium text-gray-800">{u.employee_name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{u.update_date}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${REVIEW_COLORS[u.status] || ''}`}>{u.status}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                    <div><span className="text-gray-400">Hours:</span> <span className="font-medium">{u.hours_worked}h</span></div>
                    <div><span className="text-gray-400">Completion:</span> <span className="font-medium">{u.completion_percentage}%</span></div>
                    <div><span className="text-gray-400">Need Help:</span> <span className="font-medium">{u.need_help ? 'Yes' : 'No'}</span></div>
                  </div>
                  <p className="text-sm text-gray-600"><span className="font-medium">Task:</span> {u.task_performed}</p>
                  {u.detailed_description && <p className="text-sm text-gray-500 mt-1">{u.detailed_description}</p>}
                  {u.problems_faced && <p className="text-sm text-orange-600 mt-1"><span className="font-medium">Problems:</span> {u.problems_faced}</p>}
                  {u.tomorrow_plan && <p className="text-sm text-gray-500 mt-1"><span className="font-medium">Tomorrow:</span> {u.tomorrow_plan}</p>}
                  {screenshots.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {screenshots.map((s, i) => <a key={i} href={s.url || s} target="_blank"><img src={s.url || s} className="w-16 h-16 object-cover rounded" /></a>)}
                    </div>
                  )}
                  {files.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {files.map((f, i) => <a key={i} href={f.url || f} target="_blank" className="text-xs text-blue-600 hover:underline">{f.name}</a>)}
                    </div>
                  )}
                  {canReview && u.status === 'Submitted' && (
                    <div className="flex gap-2 mt-3 pt-3 border-t">
                      <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleReview(u.id, 'Approved')}><CheckCircle size={14} /> Approve</Button>
                      <Button size="sm" variant="destructive" onClick={() => handleReview(u.id, 'Rejected')}><XCircle size={14} /> Reject</Button>
                      <Button size="sm" variant="outline" onClick={() => handleReview(u.id, 'Changes Requested')}><Edit size={14} /> Request Changes</Button>
                    </div>
                  )}
                  {u.admin_comment && <p className="text-xs text-gray-400 mt-2 italic">Admin: {u.admin_comment}</p>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}