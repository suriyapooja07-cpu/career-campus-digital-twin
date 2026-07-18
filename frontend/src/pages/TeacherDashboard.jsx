import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/LoadingSpinner';
import { useToast } from '../components/ToastNotification';

export default function TeacherDashboard() {
    const { showToast } = useToast();
    const [students, setStudents] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [recommendations, setRecommendations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sortField, setSortField] = useState('name');
    const [sortDir, setSortDir] = useState('asc');
    const [page, setPage] = useState(1);
    const [expandedRow, setExpandedRow] = useState(null);
    const [showRecs, setShowRecs] = useState(false);
    const [loadingRecs, setLoadingRecs] = useState(false);
    const perPage = 10;

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        try {
            const [studRes, anaRes] = await Promise.all([api.get('/teacher/students'), api.get('/teacher/analytics')]);
            setStudents(studRes.data || []);
            setAnalytics(anaRes.data);
        } catch (err) { console.error('Fetch error:', err); showToast('Failed to load dashboard data', 'error'); }
        finally { setLoading(false); }
    };

    const fetchRecommendations = async () => {
        setLoadingRecs(true);
        try {
            const res = await api.get('/teacher/recommendations');
            setRecommendations(res.data || []);
            setShowRecs(true);
        } catch (err) { showToast('Failed to load recommendations', 'error'); }
        finally { setLoadingRecs(false); }
    };

    if (loading) return (
        <div style={{ minHeight: '100vh', background: '#060c18' }}>
            <Navbar title="Teacher Dashboard" />
            <LoadingSpinner message="Loading analytics..." />
        </div>
    );

    const filtered = students.filter(s => {
        const q = search.toLowerCase();
        return !q || s.name?.toLowerCase().includes(q) || s.profile?.predictedDomain?.toLowerCase().includes(q);
    });

    const sorted = [...filtered].sort((a, b) => {
        let va, vb;
        switch (sortField) {
            case 'name': va = a.name || ''; vb = b.name || ''; break;
            case 'cgpa': va = a.profile?.cgpa || 0; vb = b.profile?.cgpa || 0; break;
            case 'aptitude': va = a.profile?.aptitudeScore || 0; vb = b.profile?.aptitudeScore || 0; break;
            case 'domain': va = a.profile?.predictedDomain || ''; vb = b.profile?.predictedDomain || ''; break;
            case 'placement': va = a.profile?.placementProbability || 0; vb = b.profile?.placementProbability || 0; break;
            default: va = a.name || ''; vb = b.name || '';
        }
        if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        return sortDir === 'asc' ? va - vb : vb - va;
    });

    const totalPages = Math.ceil(sorted.length / perPage);
    const paginated = sorted.slice((page - 1) * perPage, page * perPage);

    const handleSort = (field) => {
        if (sortField === field) setSortDir(p => p === 'asc' ? 'desc' : 'asc');
        else { setSortField(field); setSortDir('asc'); }
    };

    const placColor = (v) => {
        if (!v || v < 40) return '#ef4444';
        if (v < 70) return '#f59e0b';
        return '#10b981';
    };

    const domainDist = analytics?.domainDistribution || [];
    const maxDomain = Math.max(...domainDist.map(d => d.count), 1);

    /* ── Gauge SVG ──────────────────────────────────── */
    const GaugeSVG = ({ value, label, max = 10 }) => {
        const pct = (value / max) * 100;
        const color = pct >= 70 ? '#10b981' : pct >= 40 ? '#f59e0b' : '#ef4444';
        const r = 50; const cx = 60; const cy = 60;
        const startAngle = Math.PI;
        const endAngle = startAngle - (pct / 100) * Math.PI;
        const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle);
        const x2 = cx + r * Math.cos(endAngle), y2 = cy + r * Math.sin(endAngle);
        const largeArc = pct > 50 ? 1 : 0;
        const bgPath = `M ${cx + r * Math.cos(Math.PI)} ${cy + r * Math.sin(Math.PI)} A ${r} ${r} 0 1 0 ${cx + r} ${cy}`;
        const arcPath = `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 0 ${x2} ${y2}`;
        return (
            <div style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', padding: '20px', textAlign: 'center', flex: '1 1 200px' }}>
                <svg width="120" height="80" viewBox="0 0 120 70" style={{ overflow: 'visible' }}>
                    <path d={bgPath} fill="none" stroke="rgba(59,130,246,0.1)" strokeWidth="10" strokeLinecap="round" />
                    <path d={arcPath} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
                </svg>
                <div style={{ fontSize: '26px', fontWeight: '800', color, marginTop: '4px', fontFamily: "'JetBrains Mono', monospace" }}>{value.toFixed(1)}</div>
                <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
            </div>
        );
    };

    /* ── KPI card ───────────────────────────────────── */
    const KPI = ({ label, value, color, icon }) => (
        <div style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', padding: '20px 24px', flex: '1 1 200px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <span style={{ fontSize: '16px' }}>{icon}</span>
                <p style={{ color: '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: '700' }}>{label}</p>
            </div>
            <p style={{ color: color || '#e2e8f0', fontSize: '34px', fontWeight: '800', fontFamily: "'JetBrains Mono', monospace", lineHeight: 1 }}>{value}</p>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: '#060c18' }}>
            <Navbar title="Teacher Dashboard" />
            <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto' }}>

                {/* Header */}
                <div style={{ marginBottom: '24px', animation: 'floatUp 0.5s ease-out both' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: '800', color: '#e2e8f0', fontFamily: "'Outfit', sans-serif", marginBottom: '4px' }}>Analytics Dashboard</h1>
                    <p style={{ color: '#64748b', fontSize: '13px' }}>AI-powered student cohort insights & placement analytics</p>
                </div>

                {/* KPI Cards */}
                <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '24px', animation: 'floatUp 0.5s ease-out 0.05s both' }}>
                    <KPI icon="👥" label="Total Students" value={analytics?.totalStudents || 0} />
                    <KPI icon="📊" label="Avg Placement %" value={`${(analytics?.avgPlacementProbability || 0).toFixed(1)}%`} color={placColor(analytics?.avgPlacementProbability)} />
                    <KPI icon="🎯" label="Top Domain" value={domainDist.length > 0 ? domainDist.sort((a, b) => b.count - a.count)[0]?.domain?.split(' ')[0] : '—'} color="#3b82f6" />
                    <KPI icon="⚠️" label="At-Risk Students" value={analytics?.atRiskCount || 0} color="#ef4444" />
                </div>

                {/* Charts Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px', animation: 'floatUp 0.5s ease-out 0.1s both' }}>
                    {/* Domain Distribution */}
                    <div style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', padding: '24px' }}>
                        <h3 style={{ color: '#e2e8f0', fontSize: '15px', fontWeight: '700', marginBottom: '20px', fontFamily: "'Outfit', sans-serif" }}>🎯 Domain Distribution</h3>
                        {domainDist.length > 0 ? domainDist.map((d, i) => (
                            <div key={i} style={{ marginBottom: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                                    <span style={{ color: '#94a3b8', fontSize: '13px' }}>{d.domain}</span>
                                    <span style={{ color: '#3b82f6', fontSize: '13px', fontWeight: '700', fontFamily: "'JetBrains Mono', monospace" }}>{d.count}</span>
                                </div>
                                <div style={{ height: '6px', background: 'rgba(59,130,246,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                                    <div style={{ height: '100%', borderRadius: '3px', background: 'linear-gradient(90deg,#3b82f6,#10b981)', width: `${(d.count / maxDomain) * 100}%`, transition: 'width 0.8s ease' }} />
                                </div>
                            </div>
                        )) : <p style={{ color: '#64748b', fontSize: '14px' }}>No prediction data yet.</p>}
                    </div>

                    {/* CGPA vs Placement Scatter */}
                    <div style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', padding: '24px' }}>
                        <h3 style={{ color: '#e2e8f0', fontSize: '15px', fontWeight: '700', marginBottom: '20px', fontFamily: "'Outfit', sans-serif" }}>📈 CGPA vs Placement %</h3>
                        <svg width="100%" height="240" viewBox="0 0 400 240" style={{ overflow: 'visible' }}>
                            {[0, 25, 50, 75, 100].map(v => (
                                <g key={v}>
                                    <line x1="40" y1={210 - v * 2} x2="390" y2={210 - v * 2} stroke="rgba(59,130,246,0.08)" strokeWidth="1" />
                                    <text x="30" y={214 - v * 2} textAnchor="end" style={{ fontSize: '10px', fill: '#64748b' }}>{v}</text>
                                </g>
                            ))}
                            {[0, 2, 4, 6, 8, 10].map(v => (
                                <text key={v} x={40 + v * 35} y="228" textAnchor="middle" style={{ fontSize: '10px', fill: '#64748b' }}>{v}</text>
                            ))}
                            <text x="215" y="244" textAnchor="middle" style={{ fontSize: '11px', fill: '#64748b' }}>CGPA →</text>
                            {students.filter(s => s.profile).map((s, i) => {
                                const x = 40 + (s.profile.cgpa || 0) * 35;
                                const y = 210 - (s.profile.placementProbability || 0) * 2;
                                return (
                                    <circle key={i} cx={x} cy={y} r="5" fill={placColor(s.profile.placementProbability)} opacity="0.75" stroke="rgba(255,255,255,0.1)" strokeWidth="1">
                                        <title>{s.name}: CGPA={s.profile.cgpa}, Placement={s.profile.placementProbability}%</title>
                                    </circle>
                                );
                            })}
                        </svg>
                    </div>
                </div>

                {/* Gauges */}
                <div style={{ display: 'flex', gap: '14px', marginBottom: '24px', flexWrap: 'wrap', animation: 'floatUp 0.5s ease-out 0.15s both' }}>
                    <GaugeSVG value={analytics?.avgAptitude || 0} label="Avg Aptitude Score" />
                    <GaugeSVG value={analytics?.avgCgpa || 0} label="Avg CGPA" />
                    <GaugeSVG value={(analytics?.avgPlacementProbability || 0) / 10} label="Placement Index" />
                </div>

                {/* Student Table */}
                <div style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', padding: '24px', marginBottom: '20px', animation: 'floatUp 0.5s ease-out 0.2s both' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
                        <div>
                            <h3 style={{ color: '#e2e8f0', fontSize: '15px', fontWeight: '700', fontFamily: "'Outfit', sans-serif" }}>👥 Student Records</h3>
                            <p style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>{filtered.length} students</p>
                        </div>
                        <input type="text" placeholder="🔍 Search by name or domain..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
                            style={{ padding: '9px 14px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: '8px', color: '#e2e8f0', fontSize: '13px', width: '280px', outline: 'none', fontFamily: 'inherit' }} />
                    </div>

                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    {[{ key: 'name', label: 'Student' }, { key: 'cgpa', label: 'CGPA' }, { key: 'aptitude', label: 'Aptitude' }, { key: 'domain', label: 'Domain' }, { key: 'placement', label: 'Placement %' }].map(col => (
                                        <th key={col.key} onClick={() => handleSort(col.key)} style={{ textAlign: 'left', padding: '10px 12px', color: sortField === col.key ? '#60a5fa' : '#64748b', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid rgba(59,130,246,0.12)', cursor: 'pointer', userSelect: 'none', fontWeight: '700' }}>
                                            {col.label} {sortField === col.key ? (sortDir === 'asc' ? '↑' : '↓') : ''}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paginated.map((s, i) => (
                                    <React.Fragment key={i}>
                                        <tr onClick={() => setExpandedRow(expandedRow === i ? null : i)} style={{ cursor: 'pointer', borderBottom: '1px solid rgba(59,130,246,0.06)', transition: 'background 0.15s' }}
                                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.04)'}
                                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                                            <td style={{ padding: '12px', color: '#e2e8f0', fontSize: '14px', fontWeight: '500' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                    <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '11px', fontWeight: '700', color: '#60a5fa', flexShrink: 0 }}>
                                                        {s.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    {s.name}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px', color: '#94a3b8', fontSize: '14px', fontFamily: "'JetBrains Mono', monospace" }}>{s.profile?.cgpa || '—'}</td>
                                            <td style={{ padding: '12px', color: '#94a3b8', fontSize: '14px', fontFamily: "'JetBrains Mono', monospace" }}>{s.profile?.aptitudeScore || '—'}</td>
                                            <td style={{ padding: '12px' }}>
                                                {s.profile?.predictedDomain
                                                    ? <span style={{ padding: '3px 10px', borderRadius: '5px', background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', color: '#60a5fa', fontSize: '12px', fontWeight: '600' }}>{s.profile.predictedDomain}</span>
                                                    : <span style={{ color: '#64748b', fontSize: '13px' }}>—</span>}
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                {s.profile?.placementProbability != null
                                                    ? <span style={{ fontSize: '14px', fontWeight: '700', color: placColor(s.profile.placementProbability), fontFamily: "'JetBrains Mono', monospace" }}>{s.profile.placementProbability}%</span>
                                                    : <span style={{ color: '#64748b' }}>—</span>}
                                            </td>
                                        </tr>
                                        {expandedRow === i && (
                                            <tr>
                                                <td colSpan="5" style={{ padding: '16px 20px', background: 'rgba(59,130,246,0.03)', borderBottom: '1px solid rgba(59,130,246,0.1)' }}>
                                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '10px' }}>
                                                        {[
                                                            { k: 'Email', v: s.email }, { k: 'Department', v: s.department },
                                                            { k: 'Year', v: s.year }, { k: 'Backlogs', v: s.profile?.backlogs || 0 },
                                                            { k: 'Certifications', v: s.profile?.certificationsCount || 0 },
                                                            { k: 'Preferred Domain', v: s.profile?.preferredDomain || '—' }
                                                        ].map((item, j) => (
                                                            <div key={j} style={{ padding: '10px 12px', background: 'rgba(10,22,40,0.6)', borderRadius: '8px', border: '1px solid rgba(59,130,246,0.08)' }}>
                                                                <p style={{ color: '#64748b', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>{item.k}</p>
                                                                <p style={{ color: '#e2e8f0', fontSize: '13px', fontWeight: '500' }}>{item.v}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))}
                                {paginated.length === 0 && (
                                    <tr><td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>No students found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {totalPages > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '18px' }}>
                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                                <button key={p} onClick={() => setPage(p)} style={{ width: '32px', height: '32px', borderRadius: '7px', border: 'none', cursor: 'pointer', background: page === p ? '#3b82f6' : 'rgba(59,130,246,0.08)', color: page === p ? '#fff' : '#64748b', fontSize: '13px', fontWeight: '600', fontFamily: 'inherit', transition: 'all 0.2s' }}>{p}</button>
                            ))}
                        </div>
                    )}
                </div>

                {/* AI Recommendations */}
                <div style={{ background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(59,130,246,0.15)', borderRadius: '12px', padding: '24px', animation: 'floatUp 0.5s ease-out 0.25s both' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showRecs ? '18px' : '0', cursor: 'pointer' }} onClick={() => !showRecs && fetchRecommendations()}>
                        <div>
                            <h3 style={{ color: '#e2e8f0', fontSize: '15px', fontWeight: '700', fontFamily: "'Outfit', sans-serif" }}>🤖 AI Training Recommendations</h3>
                            <p style={{ color: '#64748b', fontSize: '12px', marginTop: '2px' }}>Personalized intervention strategies for your cohort</p>
                        </div>
                        <button onClick={e => { e.stopPropagation(); fetchRecommendations(); }} style={{ background: loadingRecs ? 'rgba(59,130,246,0.2)' : 'linear-gradient(135deg,#3b82f6,#1d4ed8)', color: '#fff', border: 'none', borderRadius: '8px', padding: '9px 18px', fontWeight: '700', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit', boxShadow: '0 4px 12px rgba(59,130,246,0.3)', opacity: loadingRecs ? 0.7 : 1 }}>
                            {loadingRecs ? '⏳ Loading...' : '🔄 Refresh'}
                        </button>
                    </div>
                    {showRecs && (
                        <div style={{ display: 'grid', gap: '10px' }}>
                            {recommendations.map((rec, i) => (
                                <div key={i} style={{ background: 'rgba(59,130,246,0.04)', border: '1px solid rgba(59,130,246,0.1)', borderRadius: '8px', padding: '14px 16px', display: 'flex', gap: '12px', alignItems: 'flex-start', animation: `floatUp 0.3s ease-out ${i * 0.05}s both` }}>
                                    <span style={{ color: '#3b82f6', fontSize: '16px', flexShrink: 0 }}>💡</span>
                                    <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: 1.65 }}>{rec}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
