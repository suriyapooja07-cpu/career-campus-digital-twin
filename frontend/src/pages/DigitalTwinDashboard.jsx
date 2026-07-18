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

export default function DigitalTwinDashboard() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [profile, setProfile] = useState(null);
    const [phase, setPhase] = useState('loading');
    const [activeView, setActiveView] = useState('career');
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        cgpa: '', backlogs: 0, certificationsCount: 0,
        aptitudeScore: 0, preferredDomain: ''
    });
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
                if (p) {
                    setFormData(prev => ({
                        ...prev, cgpa: p.cgpa || '', backlogs: p.backlogs || 0,
                        certificationsCount: p.certificationsCount || 0,
                        aptitudeScore: p.aptitudeScore || 0, preferredDomain: p.preferredDomain || ''
                    }));
                }
            }
        } catch (err) {
            setPhase('setup');
        }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            await api.put('/students/profile', {
                cgpa: parseFloat(formData.cgpa), backlogs: parseInt(formData.backlogs),
                certificationsCount: parseInt(formData.certificationsCount),
                aptitudeScore: parseFloat(formData.aptitudeScore),
                preferredDomain: formData.preferredDomain
            });
            showToast('Profile updated!', 'success');
            showToast('Running AI prediction...', 'info');
            await api.post('/students/predict');
            showToast('Career prediction ready!', 'success');
            await loadProfile();
            setPhase('dashboard');
        } catch (err) {
            showToast(err.response?.data?.message || 'Failed to save', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (phase === 'loading') return (
        <div style={{ minHeight: '100vh' }}>
            <Navbar title="Digital Twin" />
            <LoadingSpinner message="Loading your digital twin..." />
        </div>
    );

    // Digital Twin Score widget
    const DigitalTwinScore = () => {
        const cgpa = profile?.cgpa || 0;
        const apt = profile?.aptitudeScore || 0;
        const certs = profile?.certificationsCount || 0;
        const score = Math.min(100, Math.round(
            (cgpa / 10) * 50 + (apt / 10) * 40 + Math.min(certs, 5) * 2
        ));
        const color = score >= 70 ? '#10b981' : score >= 40 ? '#f59e0b' : '#ef4444';
        const circumference = 2 * Math.PI * 54;
        const offset = circumference - (score / 100) * circumference;

        return (
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px',
                padding: '24px', textAlign: 'center', marginBottom: '24px'
            }}>
                <svg width="140" height="140" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="54" fill="none" stroke="#1e293b" strokeWidth="8" />
                    <circle cx="60" cy="60" r="54" fill="none" stroke={color} strokeWidth="8"
                        strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
                        transform="rotate(-90 60 60)" style={{ transition: 'stroke-dashoffset 1s ease-out' }} />
                    <text x="60" y="56" textAnchor="middle" style={{ fontSize: '28px', fontWeight: '700', fill: color }}>{score}</text>
                    <text x="60" y="72" textAnchor="middle" style={{ fontSize: '10px', fill: '#64748b' }}>TWIN SCORE</text>
                </svg>
                <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '8px' }}>Your Digital Twin Composite Score</p>
            </div>
        );
    };

    const sidebarItems = [
        { id: 'career', icon: '🎯', label: 'Career Prediction' },
        { id: 'placement', icon: '📊', label: 'Placement Score' },
        { id: 'resume', icon: '📄', label: 'Resume Builder' },
        { id: 'interview', icon: '💬', label: 'Interview Prep' },
        { id: 'linkedin', icon: '🔗', label: 'LinkedIn Extractor' },
        { id: 'profile', icon: '👤', label: 'My Profile' }
    ];

    const sidebarStyle = {
        width: '220px', background: '#0f172a', borderRight: '1px solid #1e293b',
        padding: '16px 8px', flexShrink: 0, minHeight: 'calc(100vh - 57px)'
    };

    const sideItemStyle = (active) => ({
        display: 'flex', alignItems: 'center', gap: '12px', width: '100%',
        padding: '12px 16px', borderRadius: '8px', border: 'none', cursor: 'pointer',
        fontSize: '14px', fontFamily: "'IBM Plex Sans', sans-serif",
        background: active ? 'rgba(0,119,181,0.1)' : 'none',
        color: active ? '#0077b5' : '#94a3b8',
        fontWeight: active ? '600' : '400', textAlign: 'left',
        transition: 'all 0.2s', marginBottom: '4px'
    });

    // SETUP PHASE
    if (phase === 'setup') {
        const inputStyle = {
            width: '100%', padding: '12px 16px', background: '#020817',
            border: '1px solid #1e293b', borderRadius: '8px',
            color: '#f1f5f9', fontSize: '14px', fontFamily: "'IBM Plex Sans', sans-serif", outline: 'none'
        };
        const labelStyle = { display: 'block', color: '#94a3b8', fontSize: '13px', marginBottom: '6px', fontWeight: '500' };
        const fieldStyle = { marginBottom: '20px' };

        const sliderContainer = (label, value, field) => (
            <div style={fieldStyle}>
                <label style={labelStyle}>{label}: <span style={{ color: '#0077b5', fontWeight: '700' }}>{value}/10</span></label>
                <input type="range" min="0" max="10" step="0.5" value={value}
                    onChange={(e) => setFormData(prev => ({ ...prev, [field]: parseFloat(e.target.value) }))}
                    style={{ width: '100%', accentColor: '#0077b5' }} />
            </div>
        );

        return (
            <div style={{ minHeight: '100vh' }}>
                <Navbar title="Digital Twin" />
                <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 20px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px', animation: 'fadeIn 0.5s ease-out' }}>
                        Build Your Digital Twin
                    </h2>
                    <p style={{ color: '#94a3b8', marginBottom: '24px' }}>Step {step} of 3</p>
                    <div style={{ height: '4px', background: '#1e293b', borderRadius: '2px', marginBottom: '32px' }}>
                        <div style={{
                            height: '100%', borderRadius: '2px', transition: 'width 0.3s',
                            background: 'linear-gradient(90deg, #0077b5, #00a0dc)',
                            width: `${(step / 3) * 100}%`
                        }} />
                    </div>

                    <div style={{
                        background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                        padding: '32px', animation: 'fadeIn 0.3s ease-out'
                    }}>
                        {step === 1 && (
                            <>
                                <h3 style={{ color: '#f1f5f9', fontSize: '18px', marginBottom: '20px' }}>Academic Details</h3>
                                <div style={fieldStyle}>
                                    <label style={labelStyle}>CGPA (0-10)</label>
                                    <input type="number" min="0" max="10" step="0.1" style={inputStyle}
                                        value={formData.cgpa}
                                        onChange={(e) => setFormData(prev => ({ ...prev, cgpa: e.target.value }))} placeholder="e.g. 8.5" />
                                </div>
                                <div style={fieldStyle}>
                                    <label style={labelStyle}>Backlogs</label>
                                    <input type="number" min="0" style={inputStyle} value={formData.backlogs}
                                        onChange={(e) => setFormData(prev => ({ ...prev, backlogs: e.target.value }))} />
                                </div>
                                <div style={fieldStyle}>
                                    <label style={labelStyle}>Certifications Count</label>
                                    <input type="number" min="0" style={inputStyle} value={formData.certificationsCount}
                                        onChange={(e) => setFormData(prev => ({ ...prev, certificationsCount: e.target.value }))} />
                                </div>
                            </>
                        )}
                        {step === 2 && (
                            <>
                                <h3 style={{ color: '#f1f5f9', fontSize: '18px', marginBottom: '8px' }}>Skills Assessment</h3>
                                <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '20px' }}>Take a short real-time quiz to determine your aptitude.</p>

                                {!isTakingTest && testScore === null ? (
                                    <div style={{ textAlign: 'center', padding: '32px', background: '#020817', border: '1px solid #1e293b', borderRadius: '8px' }}>
                                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>🧠</div>
                                        <h4 style={{ color: '#f1f5f9', marginBottom: '16px' }}>Ready for the challenge?</h4>
                                        <button onClick={() => setIsTakingTest(true)} style={{
                                            background: 'linear-gradient(135deg, #0077b5, #00a0dc)', color: '#fff',
                                            border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: '700', cursor: 'pointer', fontFamily: "'IBM Plex Sans', sans-serif"
                                        }}>Start Aptitude Test</button>
                                    </div>
                                ) : isTakingTest ? (
                                    <AptitudeTestComponent onComplete={(score) => {
                                        setTestScore(score);
                                        setFormData(prev => ({ ...prev, aptitudeScore: score }));
                                        setIsTakingTest(false);
                                    }} />
                                ) : (
                                    <div style={{ textAlign: 'center', padding: '32px', background: 'rgba(16,185,129,0.1)', border: '1px solid #10b981', borderRadius: '8px' }}>
                                        <div style={{ fontSize: '48px', marginBottom: '16px' }}>✅</div>
                                        <h4 style={{ color: '#10b981', marginBottom: '8px' }}>Test Completed</h4>
                                        <p style={{ color: '#f1f5f9', fontSize: '24px', fontWeight: '700' }}>Score: {testScore}/10</p>
                                        <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '8px' }}>Your score has been successfully recorded.</p>
                                        <button onClick={() => { setIsTakingTest(true); setTestScore(null); }} style={{
                                            marginTop: '16px', background: 'transparent', color: '#0077b5', border: '1px solid #0077b5',
                                            borderRadius: '6px', padding: '8px 16px', fontSize: '13px', cursor: 'pointer'
                                        }}>Retake Test</button>
                                    </div>
                                )}
                            </>
                        )}
                        {step === 3 && (
                            <>
                                <h3 style={{ color: '#f1f5f9', fontSize: '18px', marginBottom: '20px' }}>Preferences</h3>
                                <div style={fieldStyle}>
                                    <label style={labelStyle}>Preferred Domain (optional)</label>
                                    <select style={{ ...inputStyle, appearance: 'none' }}
                                        value={formData.preferredDomain}
                                        onChange={(e) => setFormData(prev => ({ ...prev, preferredDomain: e.target.value }))}>
                                        <option value="">Select a domain...</option>
                                        {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                                    </select>
                                </div>
                            </>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '24px' }}>
                            {step > 1 && (
                                <button onClick={() => setStep(step - 1)} style={{
                                    background: '#0f172a', border: '1px solid #1e293b', color: '#94a3b8',
                                    borderRadius: '8px', padding: '10px 24px', cursor: 'pointer',
                                    fontFamily: "'IBM Plex Sans', sans-serif"
                                }}>← Back</button>
                            )}
                            <div style={{ marginLeft: 'auto' }}>
                                {step < 3 ? (
                                    <button onClick={() => setStep(step + 1)} style={{
                                        background: 'linear-gradient(135deg, #0077b5, #00a0dc)', color: '#fff',
                                        border: 'none', borderRadius: '8px', padding: '10px 24px', fontWeight: '700',
                                        cursor: 'pointer', fontFamily: "'IBM Plex Sans', sans-serif"
                                    }}>Next →</button>
                                ) : (
                                    <button onClick={handleSaveProfile} disabled={saving} style={{
                                        background: 'linear-gradient(135deg, #0077b5, #00a0dc)', color: '#fff',
                                        border: 'none', borderRadius: '8px', padding: '10px 24px', fontWeight: '700',
                                        cursor: 'pointer', fontFamily: "'IBM Plex Sans', sans-serif",
                                        opacity: saving ? 0.7 : 1
                                    }}>{saving ? 'Saving...' : 'Complete Setup ✓'}</button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    // DASHBOARD PHASE
    const renderProfileView = () => (
        <div style={{ padding: '24px', animation: 'fadeIn 0.5s ease-out' }}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9', marginBottom: '24px' }}>My Profile</h2>
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px'
            }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
                    {[
                        { label: 'Name', value: user?.name },
                        { label: 'CGPA', value: profile?.cgpa },
                        { label: 'Aptitude', value: `${profile?.aptitudeScore}/10` },
                        { label: 'Backlogs', value: profile?.backlogs },
                        { label: 'Certifications', value: profile?.certificationsCount },
                        { label: 'Predicted Domain', value: profile?.predictedDomain },
                        { label: 'Placement %', value: `${profile?.placementProbability || 0}%` }
                    ].map((item, i) => (
                        <div key={i} style={{ padding: '12px', background: '#020817', borderRadius: '8px', border: '1px solid #1e293b' }}>
                            <p style={{ color: '#64748b', fontSize: '12px', marginBottom: '4px' }}>{item.label}</p>
                            <p style={{ color: '#f1f5f9', fontSize: '16px', fontWeight: '600' }}>{item.value || '—'}</p>
                        </div>
                    ))}
                </div>
                <button onClick={() => { setPhase('setup'); setStep(1); }} style={{
                    marginTop: '20px', background: '#0f172a', border: '1px solid #1e293b', color: '#94a3b8',
                    borderRadius: '8px', padding: '10px 20px', cursor: 'pointer',
                    fontFamily: "'IBM Plex Sans', sans-serif"
                }}>✏ Edit Profile</button>
            </div>
        </div>
    );

    const renderContent = () => {
        switch (activeView) {
            case 'career': return <CareerRecommendation />;
            case 'placement': return <PlacementProbability profile={profile} />;
            case 'resume': return <ResumeOptimizer />;
            case 'interview': return <InterviewPrep />;
            case 'linkedin': return <LinkedInExtractor onMerge={() => showToast('LinkedIn data merged!', 'success')} />;
            case 'profile': return renderProfileView();
            default: return <CareerRecommendation />;
        }
    };

    return (
        <div style={{ minHeight: '100vh' }}>
            <Navbar title="Digital Twin" />
            <div style={{ display: 'flex' }}>
                <div style={sidebarStyle}>
                    <DigitalTwinScore />
                    {sidebarItems.map(item => (
                        <button key={item.id} style={sideItemStyle(activeView === item.id)}
                            onClick={() => setActiveView(item.id)}>
                            <span>{item.icon}</span>
                            <span>{item.label}</span>
                        </button>
                    ))}
                </div>
                <div style={{ flex: 1, overflow: 'auto', maxHeight: 'calc(100vh - 57px)' }}>
                    {renderContent()}
                </div>
            </div>
        </div>
    );
}
