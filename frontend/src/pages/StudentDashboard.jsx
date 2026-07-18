import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/ToastNotification';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import CareerRecommendation from '../components/CareerRecommendation';
import PlacementProbability from '../components/PlacementProbability';
import ResumeOptimizer from '../components/ResumeOptimizer';
import InterviewPrep from '../components/InterviewPrep';
import LinkedInExtractor from '../components/LinkedInExtractor';
import AptitudeTestComponent from '../components/AptitudeTestComponent';

const DOMAINS = [
    'Software Development', 'Data Science', 'Machine Learning', 'Web Development',
    'Cybersecurity', 'Cloud Computing', 'Mobile Development', 'DevOps',
    'Database Administration', 'AI/NLP'
];

const SIDEBAR_ITEMS = [
    { id: 'career', icon: '🎯', label: 'Career Prediction' },
    { id: 'placement', icon: '📊', label: 'Placement Score' },
    { id: 'resume', icon: '📄', label: 'Resume Builder' },
    { id: 'interview', icon: '💬', label: 'Interview Prep' },
    { id: 'linkedin', icon: '🔗', label: 'LinkedIn AI' },
    { id: 'profile', icon: '👤', label: 'My Profile' },
];

/* ── Shared style tokens ───────────────────────────── */
const panel = { background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', padding: '20px' };
const inputS = { width: '100%', padding: '10px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '8px', color: '#e2e8f0', fontSize: '14px', fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box' };
const labelS = { display: 'block', color: '#64748b', fontSize: '11px', marginBottom: '5px', fontWeight: '700', letterSpacing: '0.8px', textTransform: 'uppercase' };
const fieldDiv = { marginBottom: '16px' };
const primaryBtn = { background: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff', border: 'none', borderRadius: '9px', padding: '11px 24px', fontWeight: '700', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 14px rgba(59,130,246,0.3)', transition: 'all 0.2s' };
const ghostBtn = { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.2)', color: '#94a3b8', borderRadius: '9px', padding: '11px 24px', fontWeight: '600', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' };

export default function StudentDashboard() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [profile, setProfile] = useState(null);
    const [phase, setPhase] = useState('loading');
    const [activeView, setActiveView] = useState('career');
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({ cgpa: '', backlogs: 0, certificationsCount: 0, aptitudeScore: 0, preferredDomain: '', linkedinUrl: '' });
    const [isTakingTest, setIsTakingTest] = useState(false);
    const [testScore, setTestScore] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => { loadProfile(); }, []);

    const loadProfile = async () => {
        try {
            const res = await api.get('/students/profile');
            const p = res.data.profile;
            setProfile(p);
            if (p && p.cgpa != null && p.predictedDomain) {
                setPhase('dashboard');
            } else {
                setPhase('setup');
                if (p) setFormData(prev => ({ ...prev, cgpa: p.cgpa || '', backlogs: p.backlogs || 0, certificationsCount: p.certificationsCount || 0, aptitudeScore: p.aptitudeScore || 0, preferredDomain: p.preferredDomain || '' }));
            }
        } catch (err) { console.error('Load profile error:', err); setPhase('setup'); }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await api.put('/students/profile', { cgpa: parseFloat(formData.cgpa), backlogs: parseInt(formData.backlogs), certificationsCount: parseInt(formData.certificationsCount), aptitudeScore: parseFloat(formData.aptitudeScore), preferredDomain: formData.preferredDomain });
            showToast('Profile updated successfully!', 'success');
            showToast('Running AI career prediction...', 'info');
            const predRes = await api.post('/students/predict');
            if (predRes.data) showToast('Career prediction ready!', 'success');
            await loadProfile();
            setPhase('dashboard');
        } catch (err) { showToast(err.response?.data?.message || 'Failed to save profile', 'error'); }
        finally { setSaving(false); }
    };

    const handleLinkedInMerge = () => showToast('LinkedIn data merged!', 'success');

    if (phase === 'loading') return (
        <div style={{ minHeight: '100vh', background: '#060c18' }}>
            <Navbar title="Student Dashboard" />
            <LoadingSpinner message="Loading your career twin..." />
        </div>
    );

    /* ── SETUP PHASE ────────────────────────────────── */
    if (phase === 'setup') {
        const progressPct = (step / 4) * 100;
        const STEPS = ['Academic Details', 'Skills Assessment', 'Preferences', 'LinkedIn'];

        return (
            <div style={{ minHeight: '100vh', background: '#060c18' }}>
                <Navbar title="Student Dashboard" />
                <div style={{ maxWidth: '620px', margin: '0 auto', padding: '36px 20px' }}>
                    {/* Header */}
                    <div style={{ marginBottom: '28px', animation: 'floatUp 0.5s ease-out both' }}>
                        <p style={{ color: '#3b82f6', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1.5px', marginBottom: '8px' }}>Profile Setup · Step {step} of 4</p>
                        <h2 style={{ fontSize: '26px', fontWeight: '800', color: '#e2e8f0', fontFamily: "'Outfit', sans-serif", marginBottom: '6px' }}>Build Your Career Twin</h2>
                        <p style={{ color: '#64748b', fontSize: '14px' }}>Provide your academic details so our AI can predict your best career path.</p>
                    </div>

                    {/* Step pills */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
                        {STEPS.map((s, i) => (
                            <div key={i} style={{ padding: '5px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '600', background: i + 1 === step ? 'rgba(59,130,246,0.15)' : i + 1 < step ? 'rgba(16,185,129,0.1)' : 'rgba(255,255,255,0.03)', color: i + 1 === step ? '#60a5fa' : i + 1 < step ? '#34d399' : '#64748b', border: `1px solid ${i + 1 === step ? 'rgba(59,130,246,0.35)' : i + 1 < step ? 'rgba(16,185,129,0.25)' : 'rgba(255,255,255,0.06)'}` }}>
                                {i + 1 < step ? '✓ ' : ''}{s}
                            </div>
                        ))}
                    </div>

                    {/* Progress bar */}
                    <div style={{ height: '3px', background: 'rgba(59,130,246,0.1)', borderRadius: '2px', marginBottom: '28px' }}>
                        <div style={{ height: '100%', borderRadius: '2px', background: 'linear-gradient(90deg,#3b82f6,#10b981)', width: `${progressPct}%`, transition: 'width 0.4s ease' }} />
                    </div>

                    {/* Step content */}
                    <div style={{ ...panel, animation: 'floatUp 0.4s ease-out both' }}>
                        {step === 1 && (
                            <>
                                <h3 style={{ color: '#e2e8f0', fontSize: '17px', fontWeight: '700', marginBottom: '20px', fontFamily: "'Outfit', sans-serif" }}>🎓 Academic Details</h3>
                                <div style={fieldDiv}>
                                    <label style={labelS}>CGPA (0–10)</label>
                                    <input type="number" min="0" max="10" step="0.1" style={inputS} value={formData.cgpa} onChange={e => setFormData(p => ({ ...p, cgpa: e.target.value }))} placeholder="e.g. 8.5" />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <div style={fieldDiv}>
                                        <label style={labelS}>Backlogs</label>
                                        <input type="number" min="0" style={inputS} value={formData.backlogs} onChange={e => setFormData(p => ({ ...p, backlogs: e.target.value }))} placeholder="0" />
                                    </div>
                                    <div style={fieldDiv}>
                                        <label style={labelS}>Certifications</label>
                                        <input type="number" min="0" style={inputS} value={formData.certificationsCount} onChange={e => setFormData(p => ({ ...p, certificationsCount: e.target.value }))} placeholder="0" />
                                    </div>
                                </div>
                            </>
                        )}

                        {step === 2 && (
                            <>
                                <h3 style={{ color: '#e2e8f0', fontSize: '17px', fontWeight: '700', marginBottom: '8px', fontFamily: "'Outfit', sans-serif" }}>🧠 Skills Assessment</h3>
                                <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '20px' }}>Take a short quiz to measure your aptitude score for AI prediction.</p>
                                {!isTakingTest && testScore === null ? (
                                    <div style={{ textAlign: 'center', padding: '32px', background: 'rgba(59,130,246,0.04)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '10px' }}>
                                        <div style={{ fontSize: '44px', marginBottom: '14px' }}>🧠</div>
                                        <h4 style={{ color: '#e2e8f0', marginBottom: '8px', fontFamily: "'Outfit', sans-serif" }}>Ready for the Aptitude Challenge?</h4>
                                        <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '18px' }}>10 questions · ~5 minutes</p>
                                        <button onClick={() => setIsTakingTest(true)} style={primaryBtn}>Start Aptitude Test →</button>
                                    </div>
                                ) : isTakingTest ? (
                                    <AptitudeTestComponent onComplete={(score) => { setTestScore(score); setFormData(p => ({ ...p, aptitudeScore: score })); setIsTakingTest(false); }} />
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '32px', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: '10px' }}>
                                        <div style={{ fontSize: '44px', marginBottom: '12px' }}>✅</div>
                                        <h4 style={{ color: '#10b981', marginBottom: '8px', fontFamily: "'Outfit', sans-serif" }}>Test Completed!</h4>
                                        <p style={{ color: '#e2e8f0', fontSize: '28px', fontWeight: '800', fontFamily: "'JetBrains Mono', monospace" }}>{testScore}<span style={{ fontSize: '16px', color: '#64748b' }}>/10</span></p>
                                        <button onClick={() => { setIsTakingTest(true); setTestScore(null); }} style={{ marginTop: '14px', ...ghostBtn, fontSize: '13px', padding: '8px 16px' }}>Retake Test</button>
                                    </div>
                                )}
                            </>
                        )}

                        {step === 3 && (
                            <>
                                <h3 style={{ color: '#e2e8f0', fontSize: '17px', fontWeight: '700', marginBottom: '20px', fontFamily: "'Outfit', sans-serif" }}>🎯 Career Preferences</h3>
                                <div style={fieldDiv}>
                                    <label style={labelS}>Preferred Domain (optional)</label>
                                    <select style={{ ...inputS, appearance: 'none', cursor: 'pointer' }} value={formData.preferredDomain} onChange={e => setFormData(p => ({ ...p, preferredDomain: e.target.value }))}>
                                        <option value="">Let AI decide for me...</option>
                                        {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                                <div style={{ padding: '12px', background: 'rgba(59,130,246,0.05)', borderRadius: '8px', border: '1px solid rgba(59,130,246,0.1)' }}>
                                    <p style={{ color: '#60a5fa', fontSize: '13px' }}>💡 Our AI will predict your best-fit domain based on your CGPA, aptitude score, and certifications. Your preference is optional and may influence the recommendation.</p>
                                </div>
                            </>
                        )}

                        {step === 4 && (
                            <>
                                <h3 style={{ color: '#e2e8f0', fontSize: '17px', fontWeight: '700', marginBottom: '16px', fontFamily: "'Outfit', sans-serif" }}>🔗 LinkedIn Integration</h3>
                                <LinkedInExtractor onMerge={handleLinkedInMerge} />
                            </>
                        )}

                        {/* Navigation */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(59,130,246,0.08)' }}>
                            {step > 1 ? <button onClick={() => setStep(step - 1)} style={ghostBtn}>← Back</button> : <div />}
                            <div>
                                {step < 4
                                    ? <button onClick={() => setStep(step + 1)} style={primaryBtn}>Next Step →</button>
                                    : <button onClick={handleSaveProfile} disabled={saving} style={{ ...primaryBtn, background: saving ? 'rgba(16,185,129,0.3)' : 'linear-gradient(135deg,#10b981,#059669)', opacity: saving ? 0.7 : 1 }}>{saving ? '⏳ Saving...' : '🚀 Launch Career Twin'}</button>
                                }
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    /* ── DASHBOARD PHASE ────────────────────────────── */
    const renderProfileView = () => (
        <div style={{ padding: '24px', animation: 'fadeIn 0.4s ease-out' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                <div>
                    <h2 style={{ fontSize: '22px', fontWeight: '800', color: '#e2e8f0', fontFamily: "'Outfit', sans-serif", marginBottom: '4px' }}>My Profile</h2>
                    <p style={{ color: '#64748b', fontSize: '13px' }}>Your career twin data & academic information</p>
                </div>
                <button onClick={() => { setPhase('setup'); setStep(1); }} style={ghostBtn}>✏ Edit Profile</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '12px' }}>
                {[
                    { label: 'Name', value: user?.name, icon: '👤' },
                    { label: 'Department', value: user?.department, icon: '🏛' },
                    { label: 'Year', value: user?.year, icon: '📅' },
                    { label: 'College', value: user?.college, icon: '🎓' },
                    { label: 'CGPA', value: profile?.cgpa, icon: '📈', color: '#3b82f6' },
                    { label: 'Aptitude Score', value: `${profile?.aptitudeScore}/10`, icon: '🧠', color: '#8b5cf6' },
                    { label: 'Backlogs', value: profile?.backlogs, icon: '📋', color: profile?.backlogs > 0 ? '#ef4444' : '#10b981' },
                    { label: 'Certifications', value: profile?.certificationsCount, icon: '🏆', color: '#f59e0b' },
                    { label: 'Predicted Domain', value: profile?.predictedDomain, icon: '🎯', color: '#10b981' },
                    { label: 'Placement %', value: `${profile?.placementProbability || 0}%`, icon: '📊', color: profile?.placementProbability >= 70 ? '#10b981' : profile?.placementProbability >= 40 ? '#f59e0b' : '#ef4444' },
                ].map((item, i) => (
                    <div key={i} style={{ ...panel, padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '14px' }}>{item.icon}</span>
                            <p style={{ color: '#64748b', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{item.label}</p>
                        </div>
                        <p style={{ color: item.color || '#e2e8f0', fontSize: '17px', fontWeight: '700', fontFamily: "'JetBrains Mono', monospace" }}>{item.value || '—'}</p>
                    </div>
                ))}
            </div>
        </div>
    );

    const renderContent = () => {
        switch (activeView) {
            case 'career': return <CareerRecommendation />;
            case 'placement': return <PlacementProbability profile={profile} />;
            case 'resume': return <ResumeOptimizer />;
            case 'interview': return <InterviewPrep />;
            case 'linkedin': return <LinkedInExtractor onMerge={handleLinkedInMerge} />;
            case 'profile': return renderProfileView();
            default: return <CareerRecommendation />;
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#060c18' }}>
            <Navbar title="Student Dashboard" />
            <div style={{ display: 'flex' }}>
                {/* Sidebar */}
                <div style={{ width: '210px', background: 'rgba(10,22,40,0.95)', borderRight: '1px solid rgba(59,130,246,0.12)', padding: '16px 10px', flexShrink: 0, minHeight: 'calc(100vh - 56px)', position: 'sticky', top: '56px', height: 'fit-content' }}>
                    <p style={{ color: '#64748b', fontSize: '10px', fontWeight: '700', letterSpacing: '1.5px', textTransform: 'uppercase', padding: '0 8px', marginBottom: '10px' }}>Navigation</p>
                    {SIDEBAR_ITEMS.map(item => (
                        <button key={item.id} onClick={() => setActiveView(item.id)} style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 12px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit', marginBottom: '2px', background: activeView === item.id ? 'rgba(59,130,246,0.12)' : 'transparent', color: activeView === item.id ? '#60a5fa' : '#64748b', fontWeight: activeView === item.id ? '600' : '400', textAlign: 'left', transition: 'all 0.2s', borderLeft: `2px solid ${activeView === item.id ? '#3b82f6' : 'transparent'}` }}>
                            <span style={{ fontSize: '15px' }}>{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>
                {/* Main content */}
                <div style={{ flex: 1, overflow: 'auto', maxHeight: 'calc(100vh - 56px)' }}>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}
