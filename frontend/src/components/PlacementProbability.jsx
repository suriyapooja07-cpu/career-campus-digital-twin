import React, { useState, useEffect } from 'react';

export default function PlacementProbability({ profile }) {
    const [animatedAngle, setAnimatedAngle] = useState(0);
    const probability = profile?.placementProbability || 0;

    useEffect(() => {
        const timer = setTimeout(() => setAnimatedAngle(probability), 100);
        return () => clearTimeout(timer);
    }, [probability]);

    const cgpa = profile?.cgpa || 0;
    const aptitude = profile?.aptitudeScore || 0;
    const certs = profile?.certificationsCount || 0;
    const backlogs = profile?.backlogs || 0;

    const factors = [
        { name: 'CGPA', score: `${cgpa}/10`, weight: '40%', contribution: ((cgpa / 10) * 40).toFixed(1) },
        { name: 'Aptitude', score: `${aptitude}/10`, weight: '40%', contribution: ((aptitude / 10) * 40).toFixed(1) },
        { name: 'Certifications', score: `${certs}`, weight: '20%', contribution: (Math.min(certs, 5) * 4).toFixed(1) },
        { name: 'Backlogs', score: `${backlogs}`, weight: '-8% each', contribution: (-backlogs * 8).toFixed(1) }
    ];

    const getColor = (val) => {
        if (val < 40) return '#ef4444';
        if (val < 70) return '#f59e0b';
        return '#10b981';
    };

    const color = getColor(probability);

    // SVG semicircle gauge
    const radius = 100;
    const cx = 120;
    const cy = 120;
    const startAngle = Math.PI;
    const endAngle = 0;
    const angle = startAngle - (animatedAngle / 100) * Math.PI;

    const arcPath = (start, end, r) => {
        const x1 = cx + r * Math.cos(start);
        const y1 = cy + r * Math.sin(start);
        const x2 = cx + r * Math.cos(end);
        const y2 = cy + r * Math.sin(end);
        const largeArc = Math.abs(start - end) > Math.PI ? 1 : 0;
        return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 0 ${x2} ${y2}`;
    };

    const needleAngle = startAngle - (animatedAngle / 100) * Math.PI;
    const needleX = cx + (radius - 15) * Math.cos(needleAngle);
    const needleY = cy + (radius - 15) * Math.sin(needleAngle);

    const containerStyle = { padding: '24px', animation: 'fadeIn 0.5s ease-out' };

    return (
        <div style={containerStyle}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9', marginBottom: '32px' }}>
                Placement Readiness Score
            </h2>

            {/* Gauge */}
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px',
                padding: '40px', textAlign: 'center', marginBottom: '32px'
            }}>
                <svg width="240" height="140" viewBox="0 0 240 140" style={{ overflow: 'visible' }}>
                    {/* Background arc */}
                    <path d={arcPath(Math.PI, 0, radius)} fill="none" stroke="#1e293b" strokeWidth="16" strokeLinecap="round" />
                    {/* Red zone */}
                    <path d={arcPath(Math.PI, Math.PI - 0.4 * Math.PI, radius)} fill="none" stroke="rgba(239,68,68,0.3)" strokeWidth="16" strokeLinecap="round" />
                    {/* Amber zone */}
                    <path d={arcPath(Math.PI - 0.4 * Math.PI, Math.PI - 0.7 * Math.PI, radius)} fill="none" stroke="rgba(245,158,11,0.3)" strokeWidth="16" strokeLinecap="round" />
                    {/* Green zone */}
                    <path d={arcPath(Math.PI - 0.7 * Math.PI, 0, radius)} fill="none" stroke="rgba(16,185,129,0.3)" strokeWidth="16" strokeLinecap="round" />
                    {/* Active arc */}
                    <path d={arcPath(Math.PI, angle, radius)} fill="none" stroke={color} strokeWidth="16" strokeLinecap="round"
                        style={{ transition: 'all 1s ease-out' }} />
                    {/* Needle */}
                    <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke={color} strokeWidth="3" strokeLinecap="round"
                        style={{ transition: 'all 1s ease-out' }} />
                    <circle cx={cx} cy={cy} r="6" fill={color} style={{ transition: 'fill 1s ease-out' }} />
                    {/* Labels */}
                    <text x="15" y="135" style={{ fontSize: '12px', fill: '#64748b' }}>0</text>
                    <text x="222" y="135" style={{ fontSize: '12px', fill: '#64748b' }}>100</text>
                </svg>
                <div style={{ fontSize: '48px', fontWeight: '700', color, marginTop: '8px', transition: 'color 1s' }}>
                    {Math.round(animatedAngle)}%
                </div>
                <p style={{ color: '#64748b', fontSize: '14px', marginTop: '4px' }}>Placement Readiness Score</p>
            </div>

            {/* Factor Breakdown */}
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                padding: '24px', marginBottom: '32px', overflowX: 'auto'
            }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '16px' }}>
                    Factor Breakdown
                </h3>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr>
                            {['Factor', 'Your Score', 'Weight', 'Contribution'].map(h => (
                                <th key={h} style={{
                                    textAlign: 'left', padding: '10px 12px', color: '#64748b', fontSize: '12px',
                                    textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #1e293b'
                                }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {factors.map((f, i) => (
                            <tr key={i}>
                                <td style={{ padding: '10px 12px', color: '#f1f5f9', fontSize: '14px' }}>{f.name}</td>
                                <td style={{ padding: '10px 12px', color: '#94a3b8', fontSize: '14px', fontFamily: "'IBM Plex Mono', monospace" }}>{f.score}</td>
                                <td style={{ padding: '10px 12px', color: '#94a3b8', fontSize: '14px' }}>{f.weight}</td>
                                <td style={{
                                    padding: '10px 12px', fontSize: '14px', fontWeight: '600', fontFamily: "'IBM Plex Mono', monospace",
                                    color: parseFloat(f.contribution) >= 0 ? '#10b981' : '#ef4444'
                                }}>
                                    {parseFloat(f.contribution) >= 0 ? '+' : ''}{f.contribution} pts
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Improvement Tips */}
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px'
            }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '16px' }}>
                    Improvement Tips
                </h3>
                <div style={{ display: 'grid', gap: '12px' }}>
                    {cgpa < 7 && (
                        <div style={{ background: '#020817', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <span style={{ color: '#f59e0b' }}>🔺</span>
                            <div>
                                <p style={{ color: '#f1f5f9', fontWeight: '600', fontSize: '14px' }}>Improve CGPA</p>
                                <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>Focus on core subjects to raise your GPA above 7.0 for better placement chances.</p>
                            </div>
                        </div>
                    )}
                    {aptitude < 7 && (
                        <div style={{ background: '#020817', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <span style={{ color: '#f59e0b' }}>🔺</span>
                            <div>
                                <p style={{ color: '#f1f5f9', fontWeight: '600', fontSize: '14px' }}>Boost Aptitude Score</p>
                                <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>Practice quantitative, logical, and verbal reasoning daily on platforms like IndiaBix or PrepInsta.</p>
                            </div>
                        </div>
                    )}
                    {probability >= 70 && (
                        <div style={{ background: '#020817', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '8px', padding: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <span style={{ color: '#10b981' }}>✓</span>
                            <div>
                                <p style={{ color: '#10b981', fontWeight: '600', fontSize: '14px' }}>Great job! You're well-positioned for placement.</p>
                                <p style={{ color: '#94a3b8', fontSize: '13px', marginTop: '4px' }}>Keep building on your strengths and work on any remaining gaps.</p>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
