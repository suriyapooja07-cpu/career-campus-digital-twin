import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';
import CollaborateNavbar from '../../components/collaborate/CollaborateNavbar';
import AnalyticsChart from '../../components/collaborate/AnalyticsChart';

function StatCard({ icon, label, value, color }) {
  return (
    <div className={`rounded-2xl p-6 border border-white/10 bg-gradient-to-br ${color}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-white/60 text-sm mb-1">{label}</p>
          <p className="text-3xl font-black text-white">{value ?? '—'}</p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  );
}

export default function FacultyDashboard() {
  const { token, loading, user, API } = useCollaborate();
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [skillsData, setSkillsData] = useState(null);
  const [deptData, setDeptData] = useState(null);
  const [domainData, setDomainData] = useState(null);
  const [students, setStudents] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PER_PAGE = 10;

  useEffect(() => {
    if (!loading && !token) navigate('/collaborate/auth/faculty');
  }, [loading, token, navigate]);

  useEffect(() => {
    if (token) fetchAll();
  }, [token]);

  const fetchAll = async () => {
    setPageLoading(true);
    try {
      const [ovRes, skRes, dpRes, domRes, stRes] = await Promise.allSettled([
        API.get('/analytics/overview'),
        API.get('/analytics/skills'),
        API.get('/analytics/departments'),
        API.get('/analytics/domains'),
        API.get('/analytics/students'),
      ]);
      if (ovRes.status === 'fulfilled') setOverview(ovRes.value.data);
      if (skRes.status === 'fulfilled') {
        const d = skRes.value.data;
        setSkillsData({
          labels: d.map(x => x._id),
          datasets: [{
            label: 'Avg Rating',
            data: d.map(x => x.avgRating?.toFixed(2)),
            backgroundColor: 'rgba(59,130,246,0.6)',
            borderColor: '#3b82f6',
            borderWidth: 1,
            borderRadius: 6,
          }]
        });
      }
      if (dpRes.status === 'fulfilled') {
        const d = dpRes.value.data;
        setDeptData({
          labels: d.map(x => x._id),
          datasets: [{
            data: d.map(x => x.count),
            backgroundColor: ['#3b82f6','#8b5cf6','#ec4899','#10b981','#f59e0b','#ef4444','#06b6d4','#f97316'],
            borderWidth: 0,
          }]
        });
      }
      if (domRes.status === 'fulfilled') {
        const d = domRes.value.data;
        setDomainData({
          labels: d.map(x => x._id),
          datasets: [{
            data: d.map(x => x.count),
            backgroundColor: ['#60a5fa','#a78bfa','#f472b6','#34d399','#fbbf24','#f87171','#22d3ee','#fb923c','#a3e635','#e879f9'],
            borderWidth: 0,
          }]
        });
      }
      if (stRes.status === 'fulfilled') setStudents(stRes.value.data);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  const filtered = students.filter(s =>
    s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.department?.toLowerCase().includes(search.toLowerCase())
  );
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  if (pageLoading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)' }}>
      <div className="w-10 h-10 border-2 border-accent-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%)' }}>
      <CollaborateNavbar />
      <div className="pt-20 max-w-7xl mx-auto px-4 py-8">

        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-black text-white">Faculty Analytics</h1>
          <p className="text-white/50 text-sm mt-1">Monitor student engagement, skills, and team formation.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard icon="🎓" label="Total Students" value={overview?.totalStudents} color="from-primary-600/20 to-primary-900/20" />
          <StatCard icon="📁" label="Active Projects" value={overview?.totalProjects} color="from-accent-500/20 to-accent-900/20" />
          <StatCard icon="👥" label="Teams Formed" value={overview?.totalTeams} color="from-green-500/20 to-green-900/20" />
          <StatCard icon="📬" label="Total Invitations" value={overview?.totalInvitations} color="from-yellow-500/20 to-yellow-900/20" />
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/10 animate-slide-up">
            <h2 className="text-base font-bold text-white mb-4">Top Skills by Average Rating</h2>
            {skillsData ? <AnalyticsChart type="bar" data={skillsData} title="Skills" /> : <div className="h-48 flex items-center justify-center text-white/30">No data</div>}
          </div>
          <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-base font-bold text-white mb-4">Department Participation</h2>
            {deptData ? <AnalyticsChart type="doughnut" data={deptData} title="Departments" /> : <div className="h-48 flex items-center justify-center text-white/30">No data</div>}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up">
            <h2 className="text-base font-bold text-white mb-4">Projects by Domain</h2>
            {domainData ? <AnalyticsChart type="pie" data={domainData} title="Domains" /> : <div className="h-48 flex items-center justify-center text-white/30">No data</div>}
          </div>
          <div className="lg:col-span-2 glass rounded-2xl p-6 border border-white/10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-base font-bold text-white mb-4">Quick Stats</h2>
            <div className="grid grid-cols-2 gap-4 h-full">
              {[
                { label: 'Avg Team Size', value: overview?.avgTeamSize?.toFixed(1) || '—', icon: '👥' },
                { label: 'Acceptance Rate', value: overview?.acceptanceRate ? `${overview.acceptanceRate}%` : '—', icon: '✓' },
                { label: 'Avg Skill Score', value: overview?.avgSkillScore?.toFixed(1) || '—', icon: '⭐' },
                { label: 'Domains Active', value: overview?.activeDomains || '—', icon: '🌐' },
              ].map((stat, i) => (
                <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-4 text-center">
                  <div className="text-2xl mb-1">{stat.icon}</div>
                  <div className="text-xl font-black gradient-text">{stat.value}</div>
                  <div className="text-xs text-white/40 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Students Table */}
        <div className="glass rounded-2xl border border-white/10 animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <div className="p-6 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-white">All Students</h2>
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name or department..."
              className="px-4 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 text-sm focus:outline-none focus:border-primary-500 transition-all w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['Name', 'Department', 'Year', 'Top Skills', 'Team Status'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginated.map((student, i) => {
                  const topSkills = student.technicalSkills
                    ? Object.entries(student.technicalSkills).filter(([, v]) => v >= 3).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k)
                    : [];
                  return (
                    <tr key={student._id || i} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {(student.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm text-white font-medium">{student.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-white/60">{student.department}</td>
                      <td className="px-4 py-3 text-sm text-white/60">{student.year}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {topSkills.map(s => (
                            <span key={s} className="px-1.5 py-0.5 rounded-full bg-primary-500/10 text-primary-400 text-xs">{s}</span>
                          ))}
                          {topSkills.length === 0 && <span className="text-white/20 text-xs">—</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${student.teamId ? 'bg-green-500/20 text-green-400' : 'bg-white/10 text-white/40'}`}>
                          {student.teamId ? 'In Team' : 'Solo'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {paginated.length === 0 && (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-white/30 text-sm">No students found</td></tr>
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="p-4 border-t border-white/10 flex items-center justify-center gap-2">
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-sm disabled:opacity-30 hover:bg-white/20 transition-all">←</button>
              <span className="text-white/50 text-sm">Page {page} of {totalPages}</span>
              <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-sm disabled:opacity-30 hover:bg-white/20 transition-all">→</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
