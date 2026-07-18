import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastNotification';
import api from '../utils/api';

function CircuitNodes() {
    const nodes = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ id: i, x: Math.random() * 100, y: Math.random() * 100, dur: 2 + Math.random() * 3, delay: Math.random() * 4, size: 1.5 + Math.random() * 2 })), []);
    return <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>{nodes.map(n => <div key={n.id} style={{ position: 'absolute', left: `${n.x}%`, top: `${n.y}%`, width: `${n.size}px`, height: `${n.size}px`, borderRadius: '50%', background: '#f59e0b', animation: `nodeGlow ${n.dur}s ease-in-out infinite alternate`, animationDelay: `${n.delay}s` }} />)}</div>;
}

const inp = (err, focused) => ({
    width: '100%', padding: '11px 14px', background: 'rgba(255,255,255,0.03)',
    border: `1px solid ${err ? '#ef4444' : focused ? 'rgba(245,158,11,0.6)' : 'rgba(245,158,11,0.2)'}`,
    borderRadius: '9px', color: '#e2e8f0', fontSize: '14px', fontFamily: 'inherit', outline: 'none',
    transition: 'border-color 0.2s', boxSizing: 'border-box',
    boxShadow: focused ? '0 0 0 3px rgba(245,158,11,0.1)' : 'none',
});

export default function TeacherLogin() {
    const navigate = useNavigate();
    const { login } = useAuth();
    const { showToast } = useToast();
    const [mode, setMode] = useState('login');
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', department: '', year: '', college: '' });
    const [errors, setErrors] = useState({});
    const [focused, setFocused] = useState(null);

    const validate = () => {
        const e = {};
        if (mode === 'register') {
            if (!form.name.trim()) e.name = 'Name is required';
            if (!form.college.trim()) e.college = 'College is required';
            if (form.password.length < 8) e.password = 'Min 8 characters';
            if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
        }
        if (mode === 'login') {
            if (!form.department.trim()) e.department = 'Department is required';
            if (!form.year) e.year = 'Year is required';
        }
        if (!form.email.trim()) e.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email';
        if (!form.password) e.password = e.password || 'Password is required';
        setErrors(e); return Object.keys(e).length === 0;
    };

    const handleSubmit = async (ev) => {
        ev.preventDefault(); if (!validate()) return;
        setLoading(true);
        try {
            const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
            const body = mode === 'register'
                ? { name: form.name, email: form.email, password: form.password, role: 'teacher', college: form.college }
                : { email: form.email, password: form.password, role: 'teacher', department: form.department, year: form.year };
            const res = await api.post(endpoint, body);
            login(res.data.user, res.data.token);
            showToast(`Welcome${mode === 'login' ? ' back' : ''}, ${res.data.user.name}!`, 'success');
            navigate('/institutional/teacher/dashboard');
        } catch (err) { showToast(err.response?.data?.message || 'Authentication failed', 'error'); }
        finally { setLoading(false); }
    };

    const set = (f, v) => { setForm(p => ({ ...p, [f]: v })); if (errors[f]) setErrors(p => ({ ...p, [f]: '' })); };
    const lbl = { display: 'block', color: '#64748b', fontSize: '11px', marginBottom: '5px', fontWeight: '700', letterSpacing: '0.8px', textTransform: 'uppercase' };
    const err = { color: '#ef4444', fontSize: '11px', marginTop: '3px' };
    const fd = { marginBottom: '13px' };

    return (
        <div className="page-bg" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', background: 'radial-gradient(ellipse at 20% 40%, rgba(245,158,11,0.08) 0%, transparent 50%), radial-gradient(ellipse at 80% 60%, rgba(239,68,68,0.05) 0%, transparent 45%), repeating-linear-gradient(0deg,transparent 0px,transparent 59px,rgba(245,158,11,0.04) 59px,rgba(245,158,11,0.04) 60px), repeating-linear-gradient(90deg,transparent 0px,transparent 59px,rgba(245,158,11,0.04) 59px,rgba(245,158,11,0.04) 60px), #060c18' }}>
            <CircuitNodes />
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', padding: '16px 28px', borderBottom: '1px solid rgba(245,158,11,0.1)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/institutional')}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'linear-gradient(135deg,#f59e0b,#ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '800', color: '#fff' }}>CT</div>
                    <span style={{ color: '#64748b', fontSize: '13px' }}>Career Twin / Institutional /</span>
                    <span style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: '600' }}>Teacher Login</span>
                </div>
            </div>

            <div className="glass-card" style={{ width: '100%', maxWidth: '440px', padding: '36px', zIndex: 1, animation: 'floatUp 0.6s ease-out both', boxShadow: '0 24px 80px rgba(0,0,0,0.5)', border: '1px solid rgba(245,158,11,0.2)' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', margin: '0 auto 14px' }}>📊</div>
                    <h2 style={{ fontSize: '21px', fontWeight: '800', color: '#e2e8f0', fontFamily: "'Outfit',sans-serif", marginBottom: '3px' }}>Teacher Portal</h2>
                    <p style={{ color: '#64748b', fontSize: '13px' }}>Analytics & Student Management</p>
                </div>

                <div style={{ display: 'flex', background: 'rgba(255,255,255,0.02)', borderRadius: '10px', padding: '3px', gap: '3px', marginBottom: '24px' }}>
                    {['login', 'register'].map(t => (
                        <button key={t} onClick={() => setMode(t)} style={{ flex: 1, padding: '9px', border: 'none', cursor: 'pointer', fontSize: '13px', fontWeight: '700', fontFamily: 'inherit', borderRadius: '8px', transition: 'all 0.2s', background: mode === t ? 'linear-gradient(135deg,rgba(245,158,11,0.3),rgba(239,68,68,0.2))' : 'transparent', color: mode === t ? '#fcd34d' : '#64748b', boxShadow: mode === t ? '0 2px 8px rgba(245,158,11,0.2)' : 'none' }}>
                            {t === 'login' ? '🔑 Sign In' : '✨ Register'}
                        </button>
                    ))}
                </div>

                <form onSubmit={handleSubmit}>
                    {mode === 'register' && (<>
                        <div style={fd}><label style={lbl}>Full Name</label><input style={inp(errors.name, focused === 'name')} value={form.name} onChange={e => set('name', e.target.value)} onFocus={() => setFocused('name')} onBlur={() => setFocused(null)} placeholder="Your full name" />{errors.name && <p style={err}>{errors.name}</p>}</div>
                        <div style={fd}><label style={lbl}>College</label><input style={inp(errors.college, focused === 'college')} value={form.college} onChange={e => set('college', e.target.value)} onFocus={() => setFocused('college')} onBlur={() => setFocused(null)} placeholder="e.g. NIT Trichy" />{errors.college && <p style={err}>{errors.college}</p>}</div>
                    </>)}
                    {mode === 'login' && (<>
                        <div style={fd}><label style={lbl}>Department</label><input style={inp(errors.department, focused === 'dept')} value={form.department} onChange={e => set('department', e.target.value)} onFocus={() => setFocused('dept')} onBlur={() => setFocused(null)} placeholder="e.g. Computer Science" />{errors.department && <p style={err}>{errors.department}</p>}</div>
                        <div style={fd}><label style={lbl}>Year</label>
                            <select style={inp(errors.year, focused === 'year')} value={form.year} onChange={e => set('year', e.target.value)} onFocus={() => setFocused('year')} onBlur={() => setFocused(null)}>
                                <option value="">Select year</option>
                                {['1st', '2nd', '3rd', '4th'].map(y => <option key={y} value={y}>{y} Year</option>)}
                            </select>{errors.year && <p style={err}>{errors.year}</p>}
                        </div>
                    </>)}
                    <div style={fd}><label style={lbl}>Email</label><input type="email" style={inp(errors.email, focused === 'email')} value={form.email} onChange={e => set('email', e.target.value)} onFocus={() => setFocused('email')} onBlur={() => setFocused(null)} placeholder="you@email.com" />{errors.email && <p style={err}>{errors.email}</p>}</div>
                    <div style={{ marginBottom: mode === 'register' ? '13px' : '22px' }}><label style={lbl}>Password</label><input type="password" style={inp(errors.password, focused === 'pw')} value={form.password} onChange={e => set('password', e.target.value)} onFocus={() => setFocused('pw')} onBlur={() => setFocused(null)} placeholder="Min 8 characters" />{errors.password && <p style={err}>{errors.password}</p>}</div>
                    {mode === 'register' && <div style={{ marginBottom: '22px' }}><label style={lbl}>Confirm Password</label><input type="password" style={inp(errors.confirmPassword, focused === 'cpw')} value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} onFocus={() => setFocused('cpw')} onBlur={() => setFocused(null)} placeholder="Re-enter password" />{errors.confirmPassword && <p style={err}>{errors.confirmPassword}</p>}</div>}
                    <button type="submit" disabled={loading} style={{ width: '100%', background: loading ? 'rgba(245,158,11,0.3)' : 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#fff', border: 'none', borderRadius: '10px', padding: '13px', fontWeight: '700', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit', boxShadow: loading ? 'none' : '0 4px 16px rgba(245,158,11,0.35)', transition: 'all 0.2s' }}>
                        {loading ? '⏳ Authenticating...' : mode === 'register' ? '🚀 Create Account' : '🔑 Sign In'}
                    </button>
                </form>
                <button onClick={() => navigate('/institutional')} style={{ width: '100%', marginTop: '14px', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit', padding: '8px' }}>← Back to Institutional</button>
            </div>
        </div>
    );
}
