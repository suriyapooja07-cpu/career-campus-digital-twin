import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';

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

// Map display names → DB camelCase keys
const SKILL_KEY_MAP = {
  'Python': 'python', 'Java': 'java', 'JavaScript': 'javascript', 'C/C++': 'cCpp',
  'React': 'react', 'Node.js': 'nodejs', 'Flask': 'flask',
  'MongoDB': 'mongodb', 'MySQL': 'mysql',
  'ML': 'machineLearning', 'Deep Learning': 'deepLearning',
  'Git': 'git', 'Docker': 'docker', 'AWS': 'aws',
};
const SOFT_KEY_MAP = {
  'Leadership': 'leadership', 'Communication': 'communication',
  'Presentation': 'presentation', 'Teamwork': 'teamwork', 'Problem Solving': 'problemSolving',
};
const YEAR_MAP = { '1st Year': 1, '2nd Year': 2, '3rd Year': 3, '4th Year': 4 };

const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics', 'Electrical', 'Mechanical', 'Civil', 'Chemical', 'Biotechnology'];
const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year'];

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

export default function StudentAuth() {
  const navigate = useNavigate();
  const { login, API } = useCollaborate();
  const [activeTab, setActiveTab] = useState('login');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login form
  const [loginData, setLoginData] = useState({ email: '', password: '' });

  // Register form
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', registerNumber: '',
    department: '', year: '', college: '',
  });

  const defaultSkills = {};
  ALL_SKILLS.forEach(s => { defaultSkills[s] = 0; });
  const defaultSoft = {};
  SOFT_SKILLS.forEach(s => { defaultSoft[s] = 0; });

  const [techSkills, setTechSkills] = useState(defaultSkills);
  const [softSkills, setSoftSkills] = useState(defaultSoft);
  const [learningGoals, setLearningGoals] = useState([]);
  const [githubUrl, setGithubUrl] = useState('');
  const [linkedinUrl, setLinkedinUrl] = useState('');

  const handleLogin = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await API.post('/auth/login', loginData);
      login(res.data.token, res.data.user);
      navigate('/collaborate/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    setError('');
    try {
      // Map display skill names to DB camelCase keys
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

      const payload = {
        ...formData,
        year: YEAR_MAP[formData.year] || formData.year,
        technicalSkills: mappedTech,
        softSkills: mappedSoft,
        learningGoals,
        githubUrl,
        linkedinUrl,
      };
      const res = await API.post('/auth/register', payload);
      login(res.data.token, res.data.user);
      navigate('/collaborate/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const toggleGoal = goal => {
    setLearningGoals(prev =>
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const progressPct = (step / 3) * 100;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      {/* Bg orb */}
      <div className="fixed top-20 left-10 w-72 h-72 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }} />
      <div className="fixed bottom-10 right-10 w-64 h-64 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />

      <div className="w-full max-w-lg animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">🧠</div>
          <h1 className="text-2xl font-black gradient-text">CollaborateAI</h1>
          <p className="text-white/40 text-sm mt-1">Student Portal</p>
        </div>

        <div className="glass rounded-2xl p-8 border border-white/10">
          {/* Tabs */}
          <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-8">
            {['login', 'register'].map(tab => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setStep(1); setError(''); }}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all capitalize ${
                  activeTab === tab
                    ? 'bg-primary-600 text-white shadow-lg'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          {/* LOGIN */}
          {activeTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-white/60 mb-1">Email</label>
                <input
                  type="email"
                  value={loginData.email}
                  onChange={e => setLoginData(p => ({ ...p, email: e.target.value }))}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                  placeholder="your@email.com"
                />
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1">Password</label>
                <input
                  type="password"
                  value={loginData.password}
                  onChange={e => setLoginData(p => ({ ...p, password: e.target.value }))}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-sm hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Sign In'}
              </button>
              <p className="text-center text-white/40 text-xs">
                Don't have an account?{' '}
                <button type="button" onClick={() => setActiveTab('register')} className="text-primary-400 hover:text-primary-300">Register here</button>
              </p>
            </form>
          )}

          {/* REGISTER */}
          {activeTab === 'register' && (
            <div>
              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between text-xs text-white/40 mb-2">
                  {['Personal Info', 'Technical Skills', 'Soft Skills & Goals'].map((label, i) => (
                    <span key={i} className={step > i ? 'text-primary-400' : ''}>{label}</span>
                  ))}
                </div>
                <div className="h-1.5 rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-primary-600 to-accent-500 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <div className="text-center text-xs text-white/40 mt-1">Step {step} of 3</div>
              </div>

              {/* Step 1 */}
              {step === 1 && (
                <div className="space-y-4 animate-slide-up">
                  {[
                    { key: 'name', label: 'Full Name', type: 'text', ph: 'John Doe' },
                    { key: 'email', label: 'Email', type: 'email', ph: 'your@email.com' },
                    { key: 'password', label: 'Password', type: 'password', ph: '••••••••' },
                    { key: 'registerNumber', label: 'Register Number', type: 'text', ph: '21CS001' },
                    { key: 'college', label: 'College Name', type: 'text', ph: 'Anna University' },
                  ].map(field => (
                    <div key={field.key}>
                      <label className="block text-sm text-white/60 mb-1">{field.label}</label>
                      <input
                        type={field.type}
                        value={formData[field.key]}
                        onChange={e => setFormData(p => ({ ...p, [field.key]: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                        placeholder={field.ph}
                      />
                    </div>
                  ))}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-white/60 mb-1">Department</label>
                      <select
                        value={formData.department}
                        onChange={e => setFormData(p => ({ ...p, department: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-primary-500 transition-all"
                      >
                        <option value="" className="bg-dark-900">Select...</option>
                        {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-dark-900">{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-white/60 mb-1">Year</label>
                      <select
                        value={formData.year}
                        onChange={e => setFormData(p => ({ ...p, year: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-primary-500 transition-all"
                      >
                        <option value="" className="bg-dark-900">Select...</option>
                        {YEARS.map(y => <option key={y} value={y} className="bg-dark-900">{y}</option>)}
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (!formData.name || !formData.email || !formData.password) {
                        setError('Please fill all required fields.');
                        return;
                      }
                      setError('');
                      setStep(2);
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-sm hover:shadow-lg transition-all"
                  >
                    Next: Technical Skills →
                  </button>
                </div>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <div className="animate-slide-up">
                  <h3 className="text-sm font-semibold text-white/60 mb-4">Rate your technical skills (1 = Beginner, 5 = Expert)</h3>
                  <div className="space-y-6 max-h-80 overflow-y-auto pr-2 custom-scroll">
                    {SKILLS_GROUPS.map(grp => (
                      <div key={grp.group}>
                        <div className="text-xs font-bold text-primary-400 uppercase tracking-wider mb-3">{grp.group}</div>
                        <div className="space-y-3">
                          {grp.skills.map(skill => (
                            <SkillSlider
                              key={skill}
                              skill={skill}
                              value={techSkills[skill]}
                              onChange={(s, v) => setTechSkills(p => ({ ...p, [s]: v }))}
                            />
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3 mt-6">
                    <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl bg-white/10 text-white font-medium text-sm hover:bg-white/20 transition-all">
                      ← Back
                    </button>
                    <button onClick={() => setStep(3)} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-sm hover:shadow-lg transition-all">
                      Next: Soft Skills →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <div className="animate-slide-up space-y-5">
                  <div>
                    <h3 className="text-sm font-semibold text-white/60 mb-3">Soft Skills</h3>
                    <div className="space-y-3">
                      {SOFT_SKILLS.map(skill => (
                        <SkillSlider
                          key={skill}
                          skill={skill}
                          value={softSkills[skill]}
                          onChange={(s, v) => setSoftSkills(p => ({ ...p, [s]: v }))}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white/60 mb-3">Learning Goals</h3>
                    <div className="flex flex-wrap gap-2">
                      {LEARNING_GOALS.map(goal => (
                        <button
                          key={goal}
                          type="button"
                          onClick={() => toggleGoal(goal)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                            learningGoals.includes(goal)
                              ? 'bg-primary-600 text-white shadow-lg shadow-primary-500/30'
                              : 'bg-white/10 text-white/50 hover:bg-white/20'
                          }`}
                        >
                          {goal}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm text-white/60 mb-1">GitHub URL</label>
                    <input
                      type="url"
                      value={githubUrl}
                      onChange={e => setGithubUrl(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                      placeholder="https://github.com/username"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-white/60 mb-1">LinkedIn URL</label>
                    <input
                      type="url"
                      value={linkedinUrl}
                      onChange={e => setLinkedinUrl(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-primary-500 transition-all"
                      placeholder="https://linkedin.com/in/username"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-xl bg-white/10 text-white font-medium text-sm hover:bg-white/20 transition-all">
                      ← Back
                    </button>
                    <button
                      onClick={handleRegister}
                      disabled={loading}
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-accent-500 text-white font-bold text-sm hover:shadow-lg transition-all disabled:opacity-60"
                    >
                      {loading ? <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : '🚀 Create Account'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <p className="text-center text-white/30 text-xs mt-4">
          Are you faculty? <button onClick={() => navigate('/collaborate/auth/faculty')} className="text-primary-400 hover:underline">Faculty Login →</button>
        </p>
      </div>
    </div>
  );
}
