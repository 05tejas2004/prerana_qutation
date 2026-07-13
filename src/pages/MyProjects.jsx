const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from 'react';

import { useAuth } from '@/lib/AuthContext';
import { Link } from 'react-router-dom';
import { Briefcase, Clock, Calendar, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function MyProjects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadProjects(); }, [user]);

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
    finally { setLoading(false); }
  };

  if (loading) return <div className="p-6"><div className="animate-pulse text-gray-400">Loading your projects...</div></div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0a3d2e]">My Projects</h1>
        <p className="text-sm text-gray-500">Projects assigned to you</p>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm p-12 text-center">
          <Briefcase size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-400">No projects assigned to you yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map(p => {
            const daysLeft = p.expected_completion_date ? Math.ceil((new Date(p.expected_completion_date) - new Date()) / (1000 * 60 * 60 * 24)) : null;
            return (
              <div key={p.id} className="bg-white rounded-xl shadow-sm p-5 space-y-3 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-800 truncate">{p.project_name}</h3>
                    <p className="text-xs text-gray-400 font-mono">{p.project_code}</p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium shrink-0 ${p.priority === 'Critical' ? 'bg-red-100 text-red-700' : p.priority === 'High' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>{p.priority}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <span>{p.client_name || 'No client'}</span><span>•</span><span>{p.category}</span>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><Calendar size={12} /> {p.expected_completion_date || 'No deadline'}</span>
                  {daysLeft !== null && (
                    <span className={`flex items-center gap-1 ${daysLeft < 0 ? 'text-red-500' : daysLeft < 7 ? 'text-orange-500' : ''}`}>
                      <Clock size={12} /> {daysLeft > 0 ? `${daysLeft}d left` : 'Overdue'}
                    </span>
                  )}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs text-gray-400">Progress</span>
                    <span className="text-xs font-bold text-[#0a3d2e]">{p.completion_percentage || 0}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#0a3d2e] to-[#c9a227] rounded-full" style={{ width: `${p.completion_percentage || 0}%` }} />
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <Link to={`/projects/${p.id}`} className="flex-1"><Button variant="outline" size="sm" className="w-full">Details</Button></Link>
                  <Link to={`/daily-update?project=${p.id}`} className="flex-1"><Button size="sm" className="w-full bg-[#0a3d2e] hover:bg-[#0a3d2e]/90"><FileText size={14} /> Update</Button></Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}