import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';
import CollaborateNavbar from '../../components/collaborate/CollaborateNavbar';

const DOMAINS = ['All', 'Web Development', 'AI/ML', 'Mobile App', 'Data Science', 'DevOps', 'Cybersecurity', 'IoT', 'Blockchain', 'Game Dev', 'AR/VR'];
const DOMAIN_COLORS = {
  'Web Development': 'bg-blue-500/20 text-blue-400',
  'AI/ML': 'bg-purple-500/20 text-purple-400',
  'Mobile App': 'bg-green-500/20 text-green-400',
  'Data Science': 'bg-yellow-500/20 text-yellow-400',
  'DevOps': 'bg-orange-500/20 text-orange-400',
  'Cybersecurity': 'bg-red-500/20 text-red-400',
  'IoT': 'bg-cyan-500/20 text-cyan-400',
  'Blockchain': 'bg-indigo-500/20 text-indigo-400',
  'Game Dev': 'bg-pink-500/20 text-pink-400',
  'AR/VR': 'bg-teal-500/20 text-teal-400',
};

function ProjectCard({ project, onView }) {
  const domainColor = DOMAIN_COLORS[project.domain] || 'bg-white/10 text-white/60';
  const deadline = project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Open';

  return (
    <div className="glass rounded-2xl p-5 border border-white/10 hover:border-primary-500/40 hover:-translate-y-1 transition-all duration-300 flex flex-col group animate-slide-up">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-bold text-white group-hover:text-primary-400 transition-colors text-sm leading-snug">{project.title}</h3>
        <span className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ml-2 ${domainColor}`}>
          {project.domain}
        </span>
      </div>
      <p className="text-white/50 text-xs mb-4 leading-relaxed flex-grow line-clamp-2">{project.description}</p>
      <div className="space-y-2 mb-4">
        <div className="flex flex-wrap gap-1">
          {(project.requiredSkills || []).slice(0, 4).map(skill => (
            <span key={skill} className="px-2 py-0.5 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-xs">{skill}</span>
          ))}
          {(project.requiredSkills || []).length > 4 && (
            <span className="px-2 py-0.5 rounded-full bg-white/5 text-white/30 text-xs">+{project.requiredSkills.length - 4}</span>
          )}
        </div>
        <div className="flex items-center justify-between text-xs text-white/40">
          <span>👥 Team: {project.teamSize}</span>
          <span>📅 {deadline}</span>
        </div>
        <p className="text-xs text-white/30">By: {project.createdBy?.name || 'Anonymous'}</p>
      </div>
      <button
        onClick={() => onView(project._id)}
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white text-xs font-bold hover:shadow-lg hover:shadow-primary-500/20 transition-all"
      >
        View Details →
      </button>
    </div>
  );
}

export default function ProjectBrowse() {
  const { token, loading, API } = useCollaborate();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [domain, setDomain] = useState('All');

  useEffect(() => {
    if (!loading && !token) navigate('/collaborate/auth/student');
  }, [loading, token, navigate]);

  useEffect(() => {
    if (token) fetchProjects();
  }, [token, domain]);

  const fetchProjects = async () => {
    setPageLoading(true);
    try {
      const params = domain !== 'All' ? { domain } : {};
      const res = await API.get('/projects', { params });
      setProjects(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  const filtered = projects.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      <CollaborateNavbar />
      <div className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 animate-fade-in">
          <div>
            <h1 className="text-3xl font-black text-white">Explore Projects</h1>
            <p className="text-white/50 text-sm mt-1">{filtered.length} project{filtered.length !== 1 ? 's' : ''} available</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            {/* Search */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">🔍</span>
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="pl-9 pr-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all text-sm w-64"
              />
            </div>
            {/* Domain filter */}
            <select
              value={domain}
              onChange={e => setDomain(e.target.value)}
              className="px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-primary-500 transition-all text-sm"
            >
              {DOMAINS.map(d => <option key={d} value={d} className="bg-dark-900">{d}</option>)}
            </select>
          </div>
        </div>

        {/* Loading */}
        {pageLoading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 animate-fade-in">
            <div className="text-6xl mb-4">🔭</div>
            <h2 className="text-xl font-bold text-white mb-2">No projects found</h2>
            <p className="text-white/40 mb-6">Try adjusting your search or filter</p>
            <button onClick={() => navigate('/collaborate/projects/create')} className="px-6 py-3 rounded-xl bg-primary-600 text-white font-medium hover:bg-primary-500 transition-all">
              Create a Project
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((proj, i) => (
              <div key={proj._id} style={{ animationDelay: `${i * 0.05}s` }}>
                <ProjectCard project={proj} onView={id => navigate(`/collaborate/projects/${id}`)} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating create button */}
      <button
        onClick={() => navigate('/collaborate/projects/create')}
        id="create-project-fab"
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-r from-primary-600 to-accent-500 text-white text-2xl shadow-xl shadow-primary-500/30 hover:scale-110 transition-all duration-300 flex items-center justify-center z-40"
        title="Create new project"
      >
        +
      </button>
    </div>
  );
}
