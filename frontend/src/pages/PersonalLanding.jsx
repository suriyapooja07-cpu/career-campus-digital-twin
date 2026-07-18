import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

function CircuitNodes() {
    const nodes = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
        id: i, x: Math.random() * 100, y: Math.random() * 100,
        dur: 2 + Math.random() * 3, delay: Math.random() * 4, size: 2 + Math.random() * 2,
    })), []);
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {nodes.map(n => (<div key={n.id} style={{ position: 'absolute', left: `${n.x}%`, top: `${n.y}%`, width: `${n.size}px`, height: `${n.size}px`, borderRadius: '50%', background: n.id % 3 === 0 ? '#10b981' : '#3b82f6', animation: `nodeGlow ${n.dur}s ease-in-out infinite alternate`, animationDelay: `${n.delay}s` }} />))}
        </div>
    );
}

const FEATURES = [
    { icon: '🎯', label: 'Career Prediction', desc: 'AI predicts your best-fit domain', color: '#3b82f6' },
    { icon: '📊', label: 'Placement Score', desc: 'Real-time placement probability', color: '#10b981' },
    { icon: '📄', label: 'AI Resume', desc: 'ATS-optimized resume builder', color: '#f59e0b' },
    { icon: '💬', label: 'Interview Prep', desc: 'AI-powered mock interviews', color: '#8b5cf6' },
    { icon: '🔗', label: 'LinkedIn AI', desc: 'Auto-extract & merge profile data', color: '#0ea5e9' },
];

export default function PersonalLanding() {
    const navigate = useNavigate();
    const [hover, setHover] = React.useState(false);

    return (
        <div className="page-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
            <CircuitNodes />

            {/* Nav */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', borderBottom: '1px solid rgba(59,130,246,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/')}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'linear-gradient(135deg, #3b82f6, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '800', color: '#fff' }}>CT</div>
                    <span style={{ color: '#64748b', fontSize: '14px' }}>Career Twin</span>
                    <span style={{ color: 'rgba(59,130,246,0.3)' }}>/</span>
                    <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600' }}>Personal</span>
                </div>
                <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.15)', color: '#64748b', padding: '7px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit' }}>← Back</button>
            </div>

            <div style={{ zIndex: 1, maxWidth: '900px', width: '100%' }}>
                {/* Hero split */}
                <div style={{ display: 'flex', gap: '48px', alignItems: 'center', flexWrap: 'wrap', marginBottom: '56px', animation: 'floatUp 0.7s ease-out both' }}>
                    {/* Left text */}
                    <div style={{ flex: '1 1 380px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '20px', padding: '5px 14px', borderRadius: '999px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399', fontSize: '12px', fontWeight: '600', letterSpacing: '1px', textTransform: 'uppercase' }}>
                            👤 Personal Mode
                        </div>
                        <h1 style={{ fontSize: 'clamp(32px, 5vw, 54px)', fontWeight: '900', fontFamily: "'Outfit', sans-serif", color: '#fff', lineHeight: 1.1, marginBottom: '16px', letterSpacing: '-0.5px' }}>
                            Your Personal<br />
                            <span style={{ background: 'linear-gradient(90deg, #3b82f6, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Career Digital Twin</span>
                        </h1>
                        <p style={{ fontSize: '15px', color: '#64748b', lineHeight: 1.75, marginBottom: '32px' }}>
                            Build your AI-powered career profile. Get personalized domain predictions, placement probability, ATS-ready resume, and interview coaching — all powered by machine learning.
                        </p>
                        <button onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onClick={() => navigate('/personal/login')}
                            style={{ padding: '14px 40px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontWeight: '700', fontSize: '15px', background: hover ? 'linear-gradient(135deg, #2563eb, #059669)' : 'linear-gradient(135deg, #3b82f6, #10b981)', color: '#fff', transition: 'all 0.25s', boxShadow: hover ? '0 8px 32px rgba(59,130,246,0.4)' : '0 4px 16px rgba(59,130,246,0.25)', transform: hover ? 'translateY(-2px)' : 'none' }}>
                            🚀 Launch Your Career Twin
                        </button>
                    </div>

                    {/* Right stats panel */}
                    <div className="glass-card" style={{ flex: '1 1 260px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {[
                            { label: 'Placement Accuracy', val: '94%', color: '#10b981' },
                            { label: 'Resume ATS Score', val: '↑ 40pts', color: '#3b82f6' },
                            { label: 'Interview Success Rate', val: '3.2×', color: '#f59e0b' },
                            { label: 'AI Models Active', val: '5 Models', color: '#8b5cf6' },
                        ].map((stat, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(59,130,246,0.08)' }}>
                                <span style={{ fontSize: '13px', color: '#94a3b8' }}>{stat.label}</span>
                                <span style={{ fontSize: '16px', fontWeight: '700', color: stat.color, fontFamily: "'JetBrains Mono', monospace" }}>{stat.val}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Feature cards */}
                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', justifyContent: 'center', animation: 'floatUp 0.7s ease-out 0.2s both' }}>
                    {FEATURES.map((f, i) => (
                        <div key={i} className="glass-card" style={{ flex: '1 1 150px', maxWidth: '180px', padding: '18px 16px', textAlign: 'center' }}>
                            <div style={{ fontSize: '24px', marginBottom: '10px' }}>{f.icon}</div>
                            <p style={{ fontSize: '13px', fontWeight: '700', color: f.color, marginBottom: '6px' }}>{f.label}</p>
                            <p style={{ fontSize: '11px', color: '#64748b', lineHeight: 1.5 }}>{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
