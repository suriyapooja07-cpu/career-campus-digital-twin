import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';
import CollaborateNavbar from '../../components/collaborate/CollaborateNavbar';
import RecommendationCard from '../../components/collaborate/RecommendationCard';

const DOMAIN_COLORS = {
  'Web Development': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'AI/ML': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Mobile App': 'bg-green-500/20 text-green-400 border-green-500/30',
  'Data Science': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  'DevOps': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
};

export default function ProjectDetail() {
  const { id } = useParams();
  const { user, token, loading, API } = useCollaborate();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [recLoading, setRecLoading] = useState(false);
  const [invitedIds, setInvitedIds] = useState([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!loading && !token) navigate('/collaborate/auth/student');
  }, [loading, token, navigate]);

  useEffect(() => {
    if (token && id) fetchProject();
  }, [token, id]);

  const fetchProject = async () => {
    setPageLoading(true);
    try {
      const res = await API.get(`/projects/${id}`);
      setProject(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setPageLoading(false);
    }
  };

  const fetchRecommendations = async () => {
    setRecLoading(true);
    try {
      const res = await API.get(`/projects/${id}/recommendations`);
      setRecommendations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setRecLoading(false);
    }
  };

  const handleInvite = async (studentId) => {
    try {
      await API.post('/invitations', { toStudentId: studentId, projectId: id });
      setInvitedIds(prev => [...prev, studentId]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isCreator = user && project && (
    project.createdBy?._id === user._id ||
    project.createdBy === user._id
  );

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
        <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center text-white" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
        <div className="text-center">
          <div className="text-5xl mb-4">🚫</div>
          <h2 className="text-xl font-bold mb-2">Project not found</h2>
          <button onClick={() => navigate('/collaborate/projects')} className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm mt-3">
            Browse Projects
          </button>
        </div>
      </div>
    );
  }

  const domainColor = DOMAIN_COLORS[project.domain] || 'bg-white/10 text-white/60 border-white/20';
  const deadline = project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Open';

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      <CollaborateNavbar />
      <div className="pt-20 max-w-6xl mx-auto px-4 py-8">

        {/* Back */}
        <button onClick={() => navigate('/collaborate/projects')} className="text-white/50 hover:text-white text-sm mb-6 flex items-center gap-1 transition-colors">
          ← Back to Projects
        </button>

        {/* Project Header */}
        <div className="glass rounded-2xl p-8 border border-white/10 mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className={`px-3 py-1 rounded-full text-sm font-medium border ${domainColor}`}>{project.domain}</span>
                <span className="text-white/40 text-sm">📅 {deadline}</span>
                <span className="text-white/40 text-sm">👥 Team: {project.teamSize}</span>
              </div>
              <h1 className="text-3xl font-black text-white mb-3">{project.title}</h1>
              <p className="text-white/60 leading-relaxed mb-4">{project.description || 'No description provided.'}</p>
              <div>
                <p className="text-xs text-white/40 mb-2">Required Skills</p>
                <div className="flex flex-wrap gap-2">
                  {(project.requiredSkills || []).map(skill => (
                    <span key={skill} className="px-3 py-1 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm">{skill}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3 flex-shrink-0">
              <button onClick={handleCopyLink} className="px-4 py-2 rounded-lg glass border border-white/20 text-white/70 text-sm hover:text-white hover:border-white/40 transition-all">
                {copied ? '✓ Copied!' : '🔗 Share Link'}
              </button>
              <p className="text-xs text-white/30 text-center">By: {project.createdBy?.name || 'Unknown'}</p>
            </div>
          </div>
        </div>

        {/* Team Members (if any) */}
        {project.members && project.members.length > 0 && (
          <div className="glass rounded-2xl p-6 border border-white/10 mb-8 animate-slide-up">
            <h2 className="text-lg font-bold text-white mb-4">Current Team</h2>
            <div className="flex flex-wrap gap-3">
              {project.members.map(m => (
                <div key={m._id || m} className="flex items-center gap-2 px-4 py-2 rounded-full glass border border-white/10">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-xs font-bold text-white">
                    {(m.name || '?').charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm text-white/80">{m.name || m}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Recommendations (creator only) */}
        {isCreator && (
          <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up" style={{ animationDelay: '0.15s' }}>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white mb-1">🤖 AI Recommendations</h2>
                <p className="text-white/50 text-sm">Students best matched to your project's required skills</p>
              </div>
              {recommendations.length === 0 && !recLoading && (
                <button
                  onClick={fetchRecommendations}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white text-sm font-bold hover:shadow-lg hover:shadow-primary-500/25 transition-all"
                >
                  ✨ Get AI Matches
                </button>
              )}
            </div>

            {recLoading && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <div className="w-10 h-10 border-2 border-primary-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-white/50 text-sm">AI is analyzing student profiles...</p>
                </div>
              </div>
            )}

            {!recLoading && recommendations.length > 0 && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {recommendations.map((rec, i) => (
                  <RecommendationCard
                    key={rec.student?._id || i}
                    recommendation={rec}
                    requiredSkills={project.requiredSkills || []}
                    isInvited={invitedIds.includes(rec.student?._id)}
                    onInvite={() => handleInvite(rec.student?._id)}
                    delay={i * 0.08}
                  />
                ))}
              </div>
            )}

            {!recLoading && recommendations.length === 0 && (
              <div className="text-center py-8 text-white/30">
                <div className="text-4xl mb-2">🤖</div>
                <p>Click "Get AI Matches" to find the best candidates</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
