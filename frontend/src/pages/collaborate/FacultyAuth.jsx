import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';

const DEPARTMENTS = ['Computer Science', 'Information Technology', 'Electronics', 'Electrical', 'Mechanical', 'Civil', 'Chemical', 'Biotechnology'];

export default function FacultyAuth() {
  const navigate = useNavigate();
  const { login, API } = useCollaborate();
  const [activeTab, setActiveTab] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '', email: '', password: '', department: '', college: '',
  });

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const endpoint = activeTab === 'login' ? '/auth/faculty/login' : '/auth/faculty/register';
      const payload = activeTab === 'login'
        ? { email: formData.email, password: formData.password }
        : formData;
      const res = await API.post(endpoint, payload);
      login(res.data.token, { ...(res.data.user || res.data.faculty), role: 'faculty' });
      navigate('/collaborate/faculty');
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || `${activeTab === 'login' ? 'Login' : 'Registration'} failed. Please try again.`);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = e => setFormData(p => ({ ...p, [e.target.name]: e.target.value }));

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' }}>
      <div className="fixed top-20 right-10 w-72 h-72 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
      <div className="fixed bottom-10 left-10 w-64 h-64 rounded-full opacity-10 pointer-events-none"
        style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }} />

      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="text-4xl mb-2">👩‍🏫</div>
          <h1 className="text-2xl font-black gradient-text">Faculty Portal</h1>
          <p className="text-white/40 text-sm mt-1">CollaborateAI</p>
        </div>

        <div className="glass rounded-2xl p-8 border border-white/10">
          {/* Tabs */}
          <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-8">
            {['login', 'register'].map(tab => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setError(''); }}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all capitalize ${
                  activeTab === tab
                    ? 'bg-accent-500 text-white shadow-lg'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'register' && (
              <>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Full Name</label>
                  <input
                    name="name" type="text" value={formData.name} onChange={handleChange} required
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-accent-500 transition-all"
                    placeholder="Dr. Jane Smith"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">College</label>
                  <input
                    name="college" type="text" value={formData.college} onChange={handleChange} required
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-accent-500 transition-all"
                    placeholder="Your College Name"
                  />
                </div>
                <div>
                  <label className="block text-sm text-white/60 mb-1">Department</label>
                  <select
                    name="department" value={formData.department} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white focus:outline-none focus:border-accent-500 transition-all"
                  >
                    <option value="" className="bg-dark-900">Select Department...</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-dark-900">{d}</option>)}
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm text-white/60 mb-1">Email</label>
              <input
                name="email" type="email" value={formData.email} onChange={handleChange} required
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-accent-500 transition-all"
                placeholder="faculty@college.edu"
              />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1">Password</label>
              <input
                name="password" type="password" value={formData.password} onChange={handleChange} required
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/30 focus:outline-none focus:border-accent-500 transition-all"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-accent-600 to-primary-600 text-white font-bold text-sm hover:shadow-lg hover:shadow-accent-500/25 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading
                ? <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : activeTab === 'login' ? 'Sign In to Faculty Portal' : 'Register as Faculty'
              }
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 text-center">
            <p className="text-white/30 text-xs">
              Faculty accounts require institutional email verification.
            </p>
          </div>
        </div>

        <p className="text-center text-white/30 text-xs mt-4">
          Are you a student?{' '}
          <button onClick={() => navigate('/collaborate/auth/student')} className="text-primary-400 hover:underline">
            Student Login →
          </button>
        </p>
      </div>
    </div>
  );
}
