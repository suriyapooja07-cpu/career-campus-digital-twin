import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';
import CollaborateNavbar from '../../components/collaborate/CollaborateNavbar';

const DOMAINS = ['Web Development', 'AI/ML', 'Mobile App', 'Data Science', 'DevOps', 'Cybersecurity', 'IoT', 'Blockchain', 'Game Dev', 'AR/VR'];

const SKILLS_GROUPS = [
  { group: 'Programming', skills: ['Python', 'Java', 'JavaScript', 'C/C++'] },
  { group: 'Web', skills: ['React', 'Node.js'] },
  { group: 'Backend', skills: ['Flask'] },
  { group: 'Database', skills: ['MongoDB', 'MySQL'] },
  { group: 'AI/ML', skills: ['ML', 'Deep Learning'] },
  { group: 'Tools', skills: ['Git', 'Docker', 'AWS'] },
];

export default function ProjectCreate() {
  const { token, loading, API } = useCollaborate();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    domain: '',
    teamSize: 4,
    deadline: '',
  });
  const [selectedSkills, setSelectedSkills] = useState([]);

  useEffect(() => {
    if (!loading && !token) navigate('/collaborate/auth/student');
  }, [loading, token, navigate]);

  const toggleSkill = skill => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!formData.title.trim()) { setError('Title is required.'); return; }
    if (!formData.domain) { setError('Please select a domain.'); return; }
    if (selectedSkills.length === 0) { setError('Select at least one required skill.'); return; }

    setSubmitting(true);
    try {
      const res = await API.post('/projects', {
        ...formData,
        requiredSkills: selectedSkills,
      });
      navigate(`/collaborate/projects/${res.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create project. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      <CollaborateNavbar />
      <div className="pt-20 max-w-2xl mx-auto px-4 py-8">

        <div className="mb-8 animate-fade-in">
          <button onClick={() => navigate('/collaborate/projects')} className="text-white/50 hover:text-white text-sm mb-4 flex items-center gap-1 transition-colors">
            ← Back to Projects
          </button>
          <h1 className="text-3xl font-black text-white">Create New Project</h1>
          <p className="text-white/50 text-sm mt-1">Describe your project and find your perfect team.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up">
            <h2 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-4">Project Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Project Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                  placeholder="e.g. AI-Powered Resume Analyzer"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                  rows={4}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all resize-none"
                  placeholder="Describe your project, its goals, and what you're building..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-white/60 mb-1">Domain *</label>
                  <select
                    value={formData.domain}
                    onChange={e => setFormData(p => ({ ...p, domain: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-primary-500 transition-all"
                  >
                    <option value="" className="bg-dark-900">Select domain...</option>
                    {DOMAINS.map(d => <option key={d} value={d} className="bg-dark-900">{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Team Size</label>
                  <input
                    type="number"
                    min={2}
                    max={10}
                    value={formData.teamSize}
                    onChange={e => setFormData(p => ({ ...p, teamSize: parseInt(e.target.value) || 2 }))}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-primary-500 transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Deadline</label>
                <input
                  type="date"
                  value={formData.deadline}
                  onChange={e => setFormData(p => ({ ...p, deadline: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-primary-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Skills */}
          <div className="glass rounded-2xl p-6 border border-white/10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="text-sm font-bold text-white/60 uppercase tracking-wider mb-2">Required Skills *</h2>
            <p className="text-white/40 text-xs mb-4">Click to select skills needed for this project ({selectedSkills.length} selected)</p>
            <div className="space-y-4">
              {SKILLS_GROUPS.map(grp => (
                <div key={grp.group}>
                  <div className="text-xs font-bold text-primary-400 uppercase tracking-wider mb-2">{grp.group}</div>
                  <div className="flex flex-wrap gap-2">
                    {grp.skills.map(skill => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                          selectedSkills.includes(skill)
                            ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30 scale-105'
                            : 'bg-white/10 text-white/50 hover:bg-white/20 hover:text-white'
                        }`}
                      >
                        {selectedSkills.includes(skill) && '✓ '}{skill}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-base hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting
              ? <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Creating Project...
                </span>
              : '🚀 Create Project'
            }
          </button>
        </form>
      </div>
    </div>
  );
}
