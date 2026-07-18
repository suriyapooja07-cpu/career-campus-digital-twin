import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';
import CollaborateNavbar from '../../components/collaborate/CollaborateNavbar';

const SKILLS_GROUPS = [
  { group: 'Programming', skills: ['Python', 'Java', 'JavaScript', 'C/C++'] },
  { group: 'Web', skills: ['React', 'Node.js'] },
  { group: 'Backend', skills: ['Flask'] },
  { group: 'Database', skills: ['MongoDB', 'MySQL'] },
  { group: 'AI/ML', skills: ['ML', 'Deep Learning'] },
  { group: 'Tools', skills: ['Git', 'Docker', 'AWS'] },
];

const ALL_SKILLS = SKILLS_GROUPS.flatMap(g => g.skills);
const SOFT_SKILLS = ['Leadership', 'Communication', 'Presentation', 'Teamwork', 'Problem Solving'];
const LEARNING_GOALS = ['Learn AI', 'Learn Web Development', 'Improve Backend', 'Build Portfolio', 'Win Hackathons', 'Research Projects', 'Placement Preparation'];

const SKILL_KEY_MAP = {
  'Python': 'python', 'Java': 'java', 'JavaScript': 'javascript', 'C/C++': 'cCpp',
  'React': 'react', 'Node.js': 'nodejs', 'Flask': 'flask',
  'MongoDB': 'mongodb', 'MySQL': 'mysql',
  'ML': 'machineLearning', 'Deep Learning': 'deepLearning',
  'Git': 'git', 'Docker': 'docker', 'AWS': 'aws',
};
const SKILL_REVERSE_MAP = Object.fromEntries(Object.entries(SKILL_KEY_MAP).map(([k,v]) => [v,k]));
const SOFT_KEY_MAP = {
  'Leadership': 'leadership', 'Communication': 'communication',
  'Presentation': 'presentation', 'Teamwork': 'teamwork', 'Problem Solving': 'problemSolving',
};
const SOFT_REVERSE_MAP = Object.fromEntries(Object.entries(SOFT_KEY_MAP).map(([k,v]) => [v,k]));


function SkillSlider({ skill, value, onChange }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 text-sm text-white/70 flex-shrink-0">{skill}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(skill, star)}
            className={`w-8 h-8 rounded-lg text-sm font-bold transition-all ${
              value >= star
                ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30'
                : 'bg-white/10 text-white/30 hover:bg-white/20'
            }`}
          >
            {star}
          </button>
        ))}
      </div>
      <span className="text-xs text-white/40 w-16">
        {value === 0 ? 'No exp' : value === 1 ? 'Beginner' : value === 2 ? 'Basic' : value === 3 ? 'Intermediate' : value === 4 ? 'Advanced' : 'Expert'}
      </span>
    </div>
  );
}

export default function ProfileSetup() {
  const { user, token, loading, API } = useCollaborate();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');

  const defaultSkills = {};
  ALL_SKILLS.forEach(s => { defaultSkills[s] = 0; });
  const defaultSoft = {};
  SOFT_SKILLS.forEach(s => { defaultSoft[s] = 0; });

  const [techSkills, setTechSkills] = useState(defaultSkills);
  const [softSkills, setSoftSkills] = useState(defaultSoft);
  const [learningGoals, setLearningGoals] = useState([]);
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  useEffect(() => {
    if (!loading && !token) {
      navigate('/collaborate/auth/student');
    }
  }, [loading, token, navigate]);

  useEffect(() => {
    if (token) {
      API.get('/students/profile')
        .then(res => {
          const p = res.data.student || res.data;
          // Convert DB camelCase keys back to display names
          if (p.technicalSkills) {
            const display = {};
            ALL_SKILLS.forEach(name => {
              const dbKey = SKILL_KEY_MAP[name];
              display[name] = dbKey ? (p.technicalSkills[dbKey] || 0) : 0;
            });
            setTechSkills({ ...defaultSkills, ...display });
          }
          if (p.softSkills) {
            const display = {};
            SOFT_SKILLS.forEach(name => {
              const dbKey = SOFT_KEY_MAP[name];
              display[name] = dbKey ? (p.softSkills[dbKey] || 0) : 0;
            });
            setSoftSkills({ ...defaultSoft, ...display });
          }
          if (p.learningGoals) setLearningGoals(p.learningGoals);
          if (p.githubUrl) setGithubUrl(p.githubUrl);
          if (p.linkedinUrl) setLinkedinUrl(p.linkedinUrl);
        })
        .catch(err => console.error(err));
    }
  }, [token]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      // Map display names to DB camelCase keys
      const mappedTech = {};
      Object.entries(techSkills).forEach(([k, v]) => {
        const dbKey = SKILL_KEY_MAP[k];
        if (dbKey) mappedTech[dbKey] = v;
      });
      const mappedSoft = {};
      Object.entries(softSkills).forEach(([k, v]) => {
        const dbKey = SOFT_KEY_MAP[k];
        if (dbKey) mappedSoft[dbKey] = v;
      });
      await API.put('/students/profile', {
        technicalSkills: mappedTech,
        softSkills: mappedSoft,
        learningGoals,
        githubUrl,
        linkedinUrl,
      });
      setToast('Profile saved successfully! ✓');
      setTimeout(() => setToast(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleGoal = goal => {
    setLearningGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
        <div className="w-12 h-12 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-white" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      <CollaborateNavbar />

      {/* Toast */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 px-5 py-3 rounded-xl bg-green-500/90 text-white text-sm font-medium shadow-lg animate-slide-up">
          {toast}
        </div>
      )}

      <div className="pt-20 max-w-3xl mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-black text-white mb-1">My Profile</h1>
          <p className="text-white/50">Update your skills and learning preferences to get better matches.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Technical Skills */}
        <div className="glass rounded-2xl p-6 border border-white/10 mb-6 animate-slide-up">
          <h2 className="text-lg font-bold text-white mb-6">Technical Skills</h2>
          <div className="space-y-6">
            {SKILLS_GROUPS.map(grp => (
              <div key={grp.group}>
                <div className="text-xs font-bold text-primary-400 uppercase tracking-wider mb-3">{grp.group}</div>
                <div className="space-y-3">
                  {grp.skills.map(skill => (
                    <SkillSlider
                      key={skill}
                      skill={skill}
                      value={techSkills[skill] || 0}
                      onChange={(s, v) => setTechSkills(p => ({ ...p, [s]: v }))}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Soft Skills */}
        <div className="glass rounded-2xl p-6 border border-white/10 mb-6 animate-slide-up">
          <h2 className="text-lg font-bold text-white mb-6">Soft Skills</h2>
          <div className="space-y-3">
            {SOFT_SKILLS.map(skill => (
              <SkillSlider
                key={skill}
                skill={skill}
                value={softSkills[skill] || 0}
                onChange={(s, v) => setSoftSkills(p => ({ ...p, [s]: v }))}
              />
            ))}
          </div>
        </div>

        {/* Learning Goals */}
        <div className="glass rounded-2xl p-6 border border-white/10 mb-6 animate-slide-up">
          <h2 className="text-lg font-bold text-white mb-4">Learning Goals</h2>
          <div className="flex flex-wrap gap-2">
            {LEARNING_GOALS.map(goal => (
              <button
                key={goal}
                type="button"
                onClick={() => toggleGoal(goal)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  learningGoals.includes(goal)
                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30'
                    : 'bg-white/10 text-white/50 hover:bg-white/20 hover:text-white'
                }`}
              >
                {goal}
              </button>
            ))}
          </div>
        </div>

        {/* Links */}
        <div className="glass rounded-2xl p-6 border border-white/10 mb-6 animate-slide-up">
          <h2 className="text-lg font-bold text-white mb-4">Profile Links</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-1 flex items-center gap-2">
                <span>🐙</span> GitHub URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={githubUrl}
                  onChange={e => setGithubUrl(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                  placeholder="https://github.com/username"
                />
                {githubUrl && (
                  <a href={githubUrl} target="_blank" rel="noopener noreferrer"
                    className="px-3 py-3 rounded-xl bg-white/10 text-white/60 hover:text-white border border-white/20 text-sm transition-all">
                    →
                  </a>
                )}
              </div>
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1 flex items-center gap-2">
                <span>💼</span> LinkedIn URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={e => setLinkedinUrl(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                  placeholder="https://linkedin.com/in/username"
                />
                {linkedinUrl && (
                  <a href={linkedinUrl} target="_blank" rel="noopener noreferrer"
                    className="px-3 py-3 rounded-xl bg-white/10 text-white/60 hover:text-white border border-white/20 text-sm transition-all">
                    →
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-base hover:shadow-lg hover:shadow-primary-500/25 hover:-translate-y-0.5 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {saving
            ? <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </span>
            : '💾 Save Profile'
          }
        </button>
      </div>
    </div>
  );
}
