import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';
import CollaborateNavbar from '../../components/collaborate/CollaborateNavbar';

const SKILL_NAMES = ['Python', 'Java', 'JavaScript', 'C/C++', 'React', 'Node.js', 'Flask', 'MongoDB', 'MySQL', 'ML', 'Deep Learning', 'Git', 'Docker', 'AWS'];

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`glass-card rounded-2xl p-6 border border-white/10 hover:-translate-y-1 transition-all`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/50 text-sm mb-1">{label}</p>
          <p className={`text-3xl font-black ${color}`}>{value}</p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { user, token, loading, API } = useCollaborate();
  const navigate = useNavigate();

  const [data, setData] = useState({
    invitations: [],
    projects: [],
    skillScore: 0,
    teamStatus: 'No Team',
  });
  const [pageLoading, setPageLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState({});

  useEffect(() => {
    if (!loading && !token) {
      navigate('/collaborate/auth/student');
    }
  }, [loading, token, navigate]);

  useEffect(() => {
    if (token) {
      fetchDashboard();
    }
  }, [token]);

  const fetchDashboard = async () => {
    setPageLoading(true);
    try {
      const [invRes, projRes, profileRes] = await Promise.allSettled([
        API.get('/invitations/received'),
        API.get('/students/projects'),
        API.get('/students/profile'),
      ]);

      const invitations = invRes.status === 'fulfilled' ? invRes.value.data : [];
      const projects = projRes.status === 'fulfilled' ? projRes.value.data : [];
      const profile = profileRes.status === 'fulfilled' ? profileRes.value.data : null;

      let skillScore = 0;
      if (profile?.technicalSkills) {
        const vals = Object.values(profile.technicalSkills).filter(v => v > 0);
        if (vals.length) skillScore = (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
      }

      setData({
        invitations,
        projects,
        skillScore,
        teamStatus: profile?.teamId ? 'In Team' : 'Solo',
      });
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  const handleInvitation = async (id, action) => {
    setActionLoading(p => ({ ...p, [id]: true }));
    try {
      await API.put(`/invitations/${id}/${action}`);
      fetchDashboard();
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(p => ({ ...p, [id]: false }));
    }
  };

  if (loading || pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/50">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Top skills
  const skillData = user?.technicalSkills || {};
  const topSkills = SKILL_NAMES.map(name => ({ name, val: skillData[name] || 0 }))
    .sort((a, b) => b.val - a.val).slice(0, 5);

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      <CollaborateNavbar />
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">

        {/* Welcome Banner */}
        <div className="glass rounded-2xl p-6 mb-8 border border-primary-500/20 bg-gradient-to-r from-primary-600/10 to-accent-500/10 animate-fade-in">
          <h1 className="text-3xl font-black text-white mb-1">Welcome back, {user?.name || 'Student'}! 👋</h1>
          <p className="text-white/50">Here's what's happening with your projects and team.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="📁" label="My Projects" value={data.projects.length} color="text-primary-400" />
          <StatCard icon="📬" label="Pending Invites" value={data.invitations.filter(i => i.status === 'pending').length} color="text-yellow-400" />
          <StatCard icon="⭐" label="Skill Score" value={data.skillScore || '—'} color="text-accent-400" />
          <StatCard icon="👥" label="Team Status" value={data.teamStatus} color="text-green-400" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Actions */}
            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Browse Projects', icon: '🔍', path: '/collaborate/projects' },
                  { label: 'Create Project', icon: '➕', path: '/collaborate/projects/create' },
                  { label: 'Edit Profile', icon: '✏️', path: '/collaborate/profile' },
                ].map(action => (
                  <button
                    key={action.path}
                    onClick={() => navigate(action.path)}
                    className="p-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-primary-500/40 text-center transition-all group"
                  >
                    <div className="text-2xl mb-2">{action.icon}</div>
                    <div className="text-xs text-white/60 group-hover:text-white transition-colors">{action.label}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Pending Invitations */}
            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4">Pending Invitations
                {data.invitations.filter(i => i.status === 'pending').length > 0 && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-400 text-xs">
                    {data.invitations.filter(i => i.status === 'pending').length} new
                  </span>
                )}
              </h2>
              {data.invitations.filter(i => i.status === 'pending').length === 0 ? (
                <div className="text-center py-8 text-white/30">
                  <div className="text-4xl mb-2">📭</div>
                  <p>No pending invitations</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.invitations.filter(i => i.status === 'pending').map(inv => (
                    <div key={inv._id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:border-primary-500/20 transition-all">
                      <div>
                        <p className="font-semibold text-white text-sm">{inv.projectId?.title || 'Project'}</p>
                        <p className="text-white/50 text-xs">From: {inv.fromStudentId?.name || 'Someone'}</p>
                        {inv.compatibilityScore && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-green-500/20 text-green-400 text-xs">
                            {Math.round(inv.compatibilityScore)}% match
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleInvitation(inv._id, 'accept')}
                          disabled={actionLoading[inv._id]}
                          className="px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs font-medium hover:bg-green-500/30 transition-all border border-green-500/30 disabled:opacity-50"
                        >
                          ✓ Accept
                        </button>
                        <button
                          onClick={() => handleInvitation(inv._id, 'reject')}
                          disabled={actionLoading[inv._id]}
                          className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/30 transition-all border border-red-500/30 disabled:opacity-50"
                        >
                          ✗ Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* My Projects */}
            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4">My Projects</h2>
              {data.projects.length === 0 ? (
                <div className="text-center py-8 text-white/30">
                  <div className="text-4xl mb-2">📂</div>
                  <p className="mb-3">No projects yet</p>
                  <button onClick={() => navigate('/collaborate/projects/create')} className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm hover:bg-primary-500 transition-all">
                    Create Your First Project
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.projects.map(proj => (
                    <div key={proj._id} className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:border-primary-500/20 transition-all cursor-pointer group"
                      onClick={() => navigate(`/collaborate/projects/${proj._id}`)}>
                      <div>
                        <p className="font-semibold text-white text-sm group-hover:text-primary-400 transition-colors">{proj.title}</p>
                        <p className="text-white/50 text-xs">{proj.domain} • Team: {proj.teamSize}</p>
                      </div>
                      <span className="text-primary-400 text-lg">→</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="space-y-8">
            {/* Skill Summary */}
            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4">My Top Skills</h2>
              {topSkills.filter(s => s.val > 0).length === 0 ? (
                <div className="text-center py-4 text-white/30 text-sm">
                  <p>No skills rated yet</p>
                  <button onClick={() => navigate('/collaborate/profile')} className="mt-2 text-primary-400 text-xs hover:underline">
                    Update Profile →
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {topSkills.filter(s => s.val > 0).map(skill => (
                    <div key={skill.name}>
                      <div className="flex justify-between text-xs text-white/60 mb-1">
                        <span>{skill.name}</span>
                        <span>{skill.val}/5</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-600 to-accent-500 transition-all duration-700"
                          style={{ width: `${(skill.val / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="glass rounded-2xl p-6 border border-white/10">
              <h2 className="text-lg font-bold text-white mb-4">Recent Activity</h2>
              {data.invitations.length === 0 ? (
                <div className="text-center py-4 text-white/30 text-sm">No recent activity</div>
              ) : (
                <div className="space-y-3">
                  {data.invitations.slice(0, 5).map(inv => (
                    <div key={inv._id} className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-500/20 flex items-center justify-center text-sm flex-shrink-0">
                        📬
                      </div>
                      <div>
                        <p className="text-sm text-white/70">Invitation from <span className="text-white font-medium">{inv.fromStudentId?.name || 'Someone'}</span></p>
                        <p className="text-xs text-white/40">for {inv.projectId?.title || 'a project'}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full mt-1 inline-block ${
                          inv.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                          inv.status === 'accepted' ? 'bg-green-500/20 text-green-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>{inv.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
