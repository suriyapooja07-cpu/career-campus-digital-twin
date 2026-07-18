import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

function CircuitNodes() {
    const nodes = useMemo(() => Array.from({ length: 18 }, (_, i) => ({
        id: i, x: Math.random() * 100, y: Math.random() * 100,
        dur: 2 + Math.random() * 3, delay: Math.random() * 4, size: 2 + Math.random() * 2,
    })), []);
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {nodes.map(n => (
                <div key={n.id} style={{ position: 'absolute', left: `${n.x}%`, top: `${n.y}%`, width: `${n.size}px`, height: `${n.size}px`, borderRadius: '50%', background: n.id % 3 === 0 ? '#10b981' : '#3b82f6', animation: `nodeGlow ${n.dur}s ease-in-out infinite alternate`, animationDelay: `${n.delay}s` }} />
            ))}
        </div>
    );
}

const ROLE_CARDS = [
    {
        id: 'teacher', icon: '📊', title: 'Teacher Portal', subtitle: 'Faculty & Educators',
        desc: 'Monitor cohort performance, view AI analytics, and generate training recommendations.',
        color: '#f59e0b', glow: '245,158,11', route: '/institutional/teacher/login',
        features: ['Cohort Analytics', 'Domain Distribution', 'At-Risk Alerts'],
    },
    {
        id: 'student', icon: '🎓', title: 'Student Portal', subtitle: 'Enrolled Students',
        desc: 'Build your career digital twin, get AI placement predictions and career guidance.',
        color: '#3b82f6', glow: '59,130,246', route: '/institutional/student/login',
        features: ['Career Prediction', 'Placement Score', 'Resume AI'],
    },
];

export default function InstitutionalLanding() {
    const navigate = useNavigate();
    const [hovered, setHovered] = React.useState(null);

    return (
        <div className="page-bg" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
            <CircuitNodes />

            {/* Nav */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', borderBottom: '1px solid rgba(59,130,246,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }} onClick={() => navigate('/')}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'linear-gradient(135deg, #3b82f6, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '800', color: '#fff' }}>CT</div>
                    <span style={{ color: '#64748b', fontSize: '14px' }}>Career Twin</span>
                    <span style={{ color: 'rgba(59,130,246,0.3)' }}>/</span>
                    <span style={{ color: '#e2e8f0', fontSize: '14px', fontWeight: '600' }}>Institutional</span>
                </div>
                <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(59,130,246,0.15)', color: '#64748b', padding: '7px 16px', borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontFamily: 'inherit', fontWeight: '500' }}>← Back</button>
            </div>

            <div style={{ textAlign: 'center', zIndex: 1, animation: 'floatUp 0.6s ease-out both' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '20px', padding: '5px 16px', borderRadius: '999px', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: '#60a5fa', fontSize: '12px', fontWeight: '600', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                    🏛 Institutional Gateway
                </div>
                <h1 style={{ fontSize: 'clamp(32px, 5vw, 56px)', fontWeight: '900', fontFamily: "'Outfit', sans-serif", color: '#fff', marginBottom: '12px', letterSpacing: '-0.5px' }}>Institutional Access</h1>
                <p style={{ fontSize: '16px', color: '#64748b', marginBottom: '48px' }}>Select your role to access your portal</p>

                <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap' }}>
                    {ROLE_CARDS.map((card, i) => (
                        <div key={card.id} className="glass-card" onClick={() => navigate(card.route)}
                            onMouseEnter={() => setHovered(card.id)} onMouseLeave={() => setHovered(null)}
                            style={{
                                flex: '1 1 280px', maxWidth: '320px', padding: '32px 28px', textAlign: 'left', cursor: 'pointer',
                                border: `1px solid ${hovered === card.id ? `rgba(${card.glow},0.4)` : 'rgba(59,130,246,0.18)'}`,
                                boxShadow: hovered === card.id ? `0 0 40px rgba(${card.glow},0.15), 0 16px 40px rgba(0,0,0,0.3)` : '0 8px 32px rgba(0,0,0,0.2)',
                                transform: hovered === card.id ? 'translateY(-8px) scale(1.02)' : 'translateY(0)',
                                transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
                                animation: `floatUp 0.6s ease-out ${0.1 + i * 0.12}s both`,
                            }}>
                            <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: `rgba(${card.glow},0.1)`, border: `1px solid rgba(${card.glow},0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '26px', marginBottom: '18px' }}>{card.icon}</div>
                            <span style={{ fontSize: '11px', fontWeight: '700', color: card.color, textTransform: 'uppercase', letterSpacing: '1px' }}>{card.subtitle}</span>
                            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#e2e8f0', margin: '6px 0 10px', fontFamily: "'Outfit', sans-serif" }}>{card.title}</h3>
                            <p style={{ fontSize: '13px', color: '#64748b', lineHeight: 1.65, marginBottom: '18px' }}>{card.desc}</p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '20px' }}>
                                {card.features.map(f => (
                                    <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#94a3b8' }}>
                                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: card.color, flexShrink: 0 }} />{f}
                                    </div>
                                ))}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: card.color, fontWeight: '700', fontSize: '14px' }}>Access Portal →</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
