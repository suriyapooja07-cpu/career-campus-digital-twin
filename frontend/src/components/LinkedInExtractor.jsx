import React, { useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from './ToastNotification';
import LoadingSpinner from './LoadingSpinner';

export default function LinkedInExtractor({ onMerge }) {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [url, setUrl] = useState('');
    const [accessToken, setAccessToken] = useState('');
    const [showApiSetup, setShowApiSetup] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadStep, setLoadStep] = useState(0);
    const [activeTab, setActiveTab] = useState('certificates');
    const [certFilter, setCertFilter] = useState('All');
    const [urlError, setUrlError] = useState('');

    const loadSteps = [
        '› Connecting to LinkedIn API...',
        '› Parsing profile sections...',
        '› Extracting certificates & awards...',
        '› Fetching internships & projects...'
    ];

    const validateUrl = (value) => {
        const pattern = /linkedin\.com\/(in|pub)\//;
        if (!value) { setUrlError('URL is required'); return false; }
        if (!pattern.test(value)) { setUrlError('Must be a valid LinkedIn profile URL (linkedin.com/in/ or linkedin.com/pub/)'); return false; }
        setUrlError('');
        return true;
    };

    const handleExtract = async () => {
        if (!validateUrl(url)) return;
        setLoading(true);
        setLoadStep(0);
        const interval = setInterval(() => {
            setLoadStep(prev => prev < loadSteps.length - 1 ? prev + 1 : prev);
        }, 800);
        try {
            const res = await api.post('/linkedin/extract', { linkedinUrl: url, accessToken: accessToken || undefined });
            setProfileData(res.data);
            showToast('Profile data extracted successfully!', 'success');
        } catch (err) {
            showToast(err.response?.data?.message || 'Extraction failed', 'error');
        } finally {
            clearInterval(interval);
            setLoading(false);
        }
    };

    const handleMerge = async () => {
        if (!profileData || !user) return;
        try {
            await api.post(`/linkedin/merge/${user._id}`, { linkedinData: profileData });
            showToast('LinkedIn data merged into your profile!', 'success');
            if (onMerge) onMerge(profileData);
        } catch (err) {
            showToast('Failed to merge LinkedIn data', 'error');
        }
    };

    const handleExportJSON = () => {
        if (!profileData) return;
        const blob = new Blob([JSON.stringify(profileData, null, 2)], { type: 'application/json' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'linkedin_data.json';
        link.click();
    };

    const handleExportCSV = () => {
        if (!profileData) return;
        let csv = 'Section,Title,Details,Skills\n';
        (profileData.certificates || []).forEach(c => {
            csv += `Certificate,"${c.title}","${c.issuer} - ${c.date}","${(c.skills || []).join('; ')}"\n`;
        });
        (profileData.internships || []).forEach(i => {
            csv += `Internship,"${i.role}","${i.company} - ${i.duration}","${(i.skills || []).join('; ')}"\n`;
        });
        (profileData.projects || []).forEach(p => {
            csv += `Project,"${p.title}","${p.description}","${(p.skills || []).join('; ')}"\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'linkedin_data.csv';
        link.click();
    };

    const containerStyle = { padding: '24px', animation: 'fadeIn 0.5s ease-out' };

    const inputStyle = {
        width: '100%', padding: '12px 16px', background: '#020817',
        border: `1px solid ${urlError ? '#ef4444' : '#1e293b'}`, borderRadius: '8px',
        color: '#f1f5f9', fontSize: '14px', fontFamily: "'IBM Plex Mono', monospace",
        outline: 'none'
    };

    const btnPrimary = {
        background: 'linear-gradient(135deg, #0077b5, #00a0dc)', color: '#fff',
        border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: '700',
        cursor: 'pointer', fontSize: '14px', fontFamily: "'IBM Plex Sans', sans-serif",
        whiteSpace: 'nowrap'
    };

    const btnSecondary = {
        background: '#0f172a', border: '1px solid #1e293b', color: '#94a3b8',
        borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontSize: '13px',
        fontFamily: "'IBM Plex Sans', sans-serif"
    };

    const tabStyle = (active) => ({
        padding: '10px 24px', border: 'none', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600', fontFamily: "'IBM Plex Sans', sans-serif",
        background: 'none', color: active ? '#0077b5' : '#64748b',
        borderBottom: active ? '2px solid #0077b5' : '2px solid transparent'
    });

    const typeBadgeColors = {
        course: { bg: 'rgba(59,130,246,0.15)', color: '#3b82f6' },
        certification: { bg: 'rgba(16,185,129,0.15)', color: '#10b981' },
        hackathon: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b' },
        paper: { bg: 'rgba(139,92,246,0.15)', color: '#8b5cf6' }
    };

    if (loading) {
        return (
            <div style={containerStyle}>
                <div style={{
                    background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px',
                    padding: '60px', textAlign: 'center'
                }}>
                    <LoadingSpinner size={48} message="" />
                    <div style={{ marginTop: '24px' }}>
                        {loadSteps.map((step, i) => (
                            <p key={i} style={{
                                color: i <= loadStep ? '#0077b5' : '#334155',
                                fontSize: '14px', fontFamily: "'IBM Plex Mono', monospace",
                                marginBottom: '8px',
                                animation: i === loadStep ? 'pulse 1.5s infinite' : 'none',
                                transition: 'color 0.3s',
                                animationDelay: `${i * 0.3}s`
                            }}>{step}</p>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div style={containerStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9' }}>
                    Extract LinkedIn Profile Data
                </h2>
                <button style={btnSecondary} onClick={() => setShowApiSetup(!showApiSetup)}>
                    ⚙ API Setup
                </button>
            </div>

            {/* API Setup panel */}
            {showApiSetup && (
                <div style={{
                    background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                    padding: '20px', marginBottom: '24px'
                }}>
                    <h4 style={{ color: '#f1f5f9', marginBottom: '12px' }}>LinkedIn API Configuration</h4>
                    <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '12px', lineHeight: '1.6' }}>
                        To use real LinkedIn API data, you need OAuth credentials with scopes:
                        <code style={{ color: '#0077b5' }}> r_liteprofile, r_emailaddress, r_member_social</code>.
                        Note: Certifications and Projects are not available via standard LinkedIn API.
                    </p>
                    <input
                        type="password"
                        placeholder="Paste your Bearer token here..."
                        value={accessToken}
                        onChange={(e) => setAccessToken(e.target.value)}
                        style={{ ...inputStyle, border: '1px solid #1e293b' }}
                    />
                </div>
            )}

            {/* URL Input */}
            <div style={{
                display: 'flex', gap: '12px', marginBottom: urlError ? '4px' : '16px'
            }}>
                <input
                    type="text"
                    placeholder="https://linkedin.com/in/username"
                    value={url}
                    onChange={(e) => { setUrl(e.target.value); if (urlError) validateUrl(e.target.value); }}
                    style={inputStyle}
                />
                <button style={btnPrimary} onClick={handleExtract}>Extract →</button>
            </div>
            {urlError && <p style={{ color: '#ef4444', fontSize: '12px', marginBottom: '16px' }}>{urlError}</p>}

            <button style={{ ...btnSecondary, fontSize: '12px', marginBottom: '32px' }}
                onClick={() => { setUrl('https://linkedin.com/in/priya-subramaniam'); setUrlError(''); }}>
                📎 Use Demo URL
            </button>

            {/* Profile Summary */}
            {profileData && (
                <>
                    <div style={{
                        background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                        padding: '24px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '20px'
                    }}>
                        <div style={{
                            width: '56px', height: '56px', borderRadius: '50%',
                            background: 'linear-gradient(135deg, #0077b5, #00a0dc)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '20px', fontWeight: '700', color: '#fff', flexShrink: 0
                        }}>{profileData.avatar}</div>
                        <div style={{ flex: 1 }}>
                            <h3 style={{ color: '#f1f5f9', fontSize: '18px', fontWeight: '600' }}>{profileData.name}</h3>
                            <p style={{ color: '#94a3b8', fontSize: '13px' }}>{profileData.headline}</p>
                            {profileData.location && <p style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>📍 {profileData.location}</p>}
                        </div>
                        <div style={{ display: 'flex', gap: '24px' }}>
                            {[
                                { label: 'Certificates', count: (profileData.certificates || []).length },
                                { label: 'Internships', count: (profileData.internships || []).length },
                                { label: 'Projects', count: (profileData.projects || []).length }
                            ].map((s, i) => (
                                <div key={i} style={{ textAlign: 'center' }}>
                                    <div style={{ fontSize: '24px', fontWeight: '700', color: '#0077b5' }}>{s.count}</div>
                                    <div style={{ fontSize: '11px', color: '#64748b' }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tabs */}
                    <div style={{ display: 'flex', borderBottom: '1px solid #1e293b', marginBottom: '20px' }}>
                        {['certificates', 'internships', 'projects'].map(tab => (
                            <button key={tab} style={tabStyle(activeTab === tab)} onClick={() => setActiveTab(tab)}>
                                {tab === 'certificates' ? 'Certificates & Awards' : tab === 'internships' ? 'Internships' : 'Projects'}
                            </button>
                        ))}
                    </div>

                    {/* Certificates Tab */}
                    {activeTab === 'certificates' && (
                        <div>
                            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                                {['All', 'course', 'certification', 'hackathon', 'paper'].map(f => (
                                    <button key={f} style={{
                                        padding: '6px 14px', borderRadius: '16px', border: 'none', cursor: 'pointer',
                                        fontSize: '12px', fontWeight: '500', fontFamily: "'IBM Plex Sans', sans-serif",
                                        background: certFilter === f ? '#0077b5' : '#1e293b',
                                        color: certFilter === f ? '#fff' : '#94a3b8'
                                    }} onClick={() => setCertFilter(f)}>
                                        {f.charAt(0).toUpperCase() + f.slice(1)}
                                    </button>
                                ))}
                            </div>
                            {(profileData.certificates || [])
                                .filter(c => certFilter === 'All' || c.type === certFilter)
                                .map((cert, i) => {
                                    const badge = typeBadgeColors[cert.type] || typeBadgeColors.course;
                                    return (
                                        <div key={i} style={{
                                            background: '#020817', border: '1px solid #1e293b', borderRadius: '8px',
                                            padding: '16px', marginBottom: '12px'
                                        }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                                <div>
                                                    <span style={{
                                                        padding: '2px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: '600',
                                                        background: badge.bg, color: badge.color, marginRight: '8px'
                                                    }}>{cert.type}</span>
                                                    <span style={{ color: '#64748b', fontSize: '12px' }}>{cert.date}</span>
                                                </div>
                                            </div>
                                            <h4 style={{ color: '#f1f5f9', fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>{cert.title}</h4>
                                            <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>{cert.issuer}</p>
                                            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
                                                {(cert.skills || []).map((s, j) => (
                                                    <span key={j} style={{
                                                        padding: '2px 8px', borderRadius: '4px', fontSize: '11px',
                                                        background: 'rgba(0,119,181,0.15)', color: '#0077b5'
                                                    }}>{s}</span>
                                                ))}
                                            </div>
                                            {cert.credentialId && (
                                                <p style={{ color: '#64748b', fontSize: '11px', fontFamily: "'IBM Plex Mono', monospace" }}>
                                                    ID: {cert.credentialId}
                                                </p>
                                            )}
                                        </div>
                                    );
                                })}
                        </div>
                    )}

                    {/* Internships Tab */}
                    {activeTab === 'internships' && (
                        <div>
                            {(profileData.internships || []).map((intern, i) => (
                                <div key={i} style={{
                                    background: '#020817', border: '1px solid #1e293b', borderRadius: '8px',
                                    padding: '20px', marginBottom: '12px'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div>
                                            <h4 style={{ color: '#f1f5f9', fontSize: '16px', fontWeight: '600' }}>{intern.role}</h4>
                                            <p style={{ color: '#0077b5', fontSize: '14px', fontWeight: '500' }}>{intern.company}</p>
                                        </div>
                                        <div style={{ textAlign: 'right' }}>
                                            <p style={{ color: '#94a3b8', fontSize: '13px' }}>{intern.duration}</p>
                                            <p style={{ color: '#64748b', fontSize: '12px' }}>{intern.location}</p>
                                        </div>
                                    </div>
                                    <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '12px', lineHeight: '1.6' }}>
                                        {intern.description}
                                    </p>
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '12px' }}>
                                        {(intern.skills || []).map((s, j) => (
                                            <span key={j} style={{
                                                padding: '3px 10px', borderRadius: '4px', fontSize: '11px',
                                                background: 'rgba(16,185,129,0.15)', color: '#10b981'
                                            }}>{s}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Projects Tab */}
                    {activeTab === 'projects' && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                            {(profileData.projects || []).map((proj, i) => (
                                <div key={i} style={{
                                    background: '#020817', border: '1px solid #1e293b', borderRadius: '8px', padding: '20px'
                                }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <h4 style={{ color: '#f1f5f9', fontSize: '15px', fontWeight: '600' }}>{proj.title}</h4>
                                        <span style={{ color: '#64748b', fontSize: '12px' }}>{proj.date}</span>
                                    </div>
                                    <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: '1.6', marginBottom: '12px' }}>
                                        {proj.description}
                                    </p>
                                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
                                        {(proj.skills || []).map((s, j) => (
                                            <span key={j} style={{
                                                padding: '2px 8px', borderRadius: '4px', fontSize: '11px',
                                                background: 'rgba(139,92,246,0.15)', color: '#8b5cf6'
                                            }}>{s}</span>
                                        ))}
                                    </div>
                                    {proj.link && (
                                        <a href={proj.link} target="_blank" rel="noopener noreferrer" style={{
                                            color: '#0077b5', fontSize: '12px', fontFamily: "'IBM Plex Mono', monospace",
                                            textDecoration: 'none'
                                        }}>
                                            🔗 {proj.link}
                                        </a>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Export & Merge buttons */}
                    <div style={{
                        display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px',
                        flexWrap: 'wrap'
                    }}>
                        <button style={btnSecondary} onClick={handleExportJSON}>↓ Export JSON</button>
                        <button style={btnSecondary} onClick={handleExportCSV}>↓ Export CSV</button>
                        {user && (
                            <button style={btnPrimary} onClick={handleMerge}>
                                Merge into Profile
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}
