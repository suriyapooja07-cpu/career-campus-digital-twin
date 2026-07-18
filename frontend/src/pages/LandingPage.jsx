import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

function CircuitNodes() {
    const nodes = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
        id: i, x: Math.random() * 100, y: Math.random() * 100,
        dur: 2 + Math.random() * 3, delay: Math.random() * 4, size: 2 + Math.random() * 2.5,
    })), []);
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {nodes.map(n => (
                <div key={n.id} style={{
                    position: 'absolute', left: `${n.x}%`, top: `${n.y}%`,
                    width: `${n.size}px`, height: `${n.size}px`, borderRadius: '50%',
                    background: n.id % 4 === 0 ? '#10b981' : '#3b82f6',
                    animation: `nodeGlow ${n.dur}s ease-in-out infinite alternate`,
                    animationDelay: `${n.delay}s`,
                }} />
            ))}
        </div>
    );
}

export default function LandingPage() {
    const navigate = useNavigate();

    const cards = [
        {
            id: 'inst', icon: '🏛', title: 'Institutional', subtitle: 'For colleges, teachers & students',
            desc: 'Monitor cohort analytics, track placements, and manage career development at scale.',
            tags: ['Teacher Portal', 'Student Portal', 'Analytics'],
            color: '#3b82f6', glow: '59,130,246', route: '/institutional',
            badge: 'Academic',
        },
        {
            id: 'personal', icon: '👤', title: 'Personal', subtitle: 'For individual career development',
            desc: 'Build your AI career twin, optimize your resume, and prepare for interviews.',
            tags: ['AI Predictions', 'Resume Builder', 'Interview Prep'],
            color: '#10b981', glow: '16,185,129', route: '/personal',
            badge: 'Individual',
        },
    ];

    const features = [
        { icon: '🎯', label: 'Career Prediction' }, { icon: '📊', label: 'Placement Score' },
        { icon: '📄', label: 'AI Resume' }, { icon: '💬', label: 'Interview Prep' },
        { icon: '🔗', label: 'LinkedIn AI' }, { icon: '🧠', label: 'Aptitude Test' },
    ];

    return (
        <div className="page-bg" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '40px 20px' }}>
            <style>{`
                .land-card { transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1); cursor: pointer; }
                .land-card:hover { transform: translateY(-10px) scale(1.02); }
                .feat-pill { transition: all 0.2s; cursor: default; }
                .feat-pill:hover { background: rgba(59,130,246,0.15); border-color: rgba(59,130,246,0.4); }
            `}</style>
            <CircuitNodes />

            {/* Top nav bar */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 32px', borderBottom: '1px solid rgba(59,130,246,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(135deg, #3b82f6, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: '800', color: '#fff', boxShadow: '0 0 20px rgba(59,130,246,0.3)' }}>CT</div>
                    <span style={{ color: '#e2e8f0', fontWeight: '700', fontSize: '15px', fontFamily: "'Outfit', sans-serif" }}>Career Twin</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: '999px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                    <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981', animation: 'pulse 2s ease-in-out infinite' }} />
                    <span style={{ color: '#10b981', fontSize: '12px', fontWeight: '600' }}>AI Live</span>
                </div>
            </div>

            {/* Hero */}
            <div style={{ textAlign: 'center', zIndex: 1, maxWidth: '800px', animation: 'floatUp 0.7s ease-out both' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '24px', padding: '6px 16px', borderRadius: '999px', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.2)', color: '#60a5fa', fontSize: '12px', fontWeight: '600', letterSpacing: '1.5px', textTransform: 'uppercase' }}>
                    <span style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>⚡</span> AI-Powered Career Intelligence
                </div>

                <h1 style={{ fontSize: 'clamp(42px, 7vw, 80px)', fontWeight: '900', fontFamily: "'Outfit', sans-serif", color: '#fff', lineHeight: 1.05, marginBottom: '8px', letterSpacing: '-1.5px' }}>
                    Campus to Corporate
                </h1>
                <h2 style={{ fontSize: 'clamp(28px, 4.5vw, 52px)', fontWeight: '800', fontFamily: "'Outfit', sans-serif", background: 'linear-gradient(90deg, #3b82f6, #10b981)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '20px', letterSpacing: '-0.5px' }}>
                    Digital Twin Platform
                </h2>
                <p style={{ fontSize: '17px', color: '#64748b', marginBottom: '52px', maxWidth: '560px', margin: '0 auto 52px', lineHeight: 1.7 }}>
                    AI-driven career prediction, placement analytics, resume optimization, and interview preparation — all in one platform.
                </p>

                {/* Cards */}
                <div style={{ display: 'flex', gap: '20px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '52px' }}>
                    {cards.map((card, ci) => (
                        <div key={card.id} className="land-card glass-card" onClick={() => navigate(card.route)} style={{
                            flex: '1 1 300px', maxWidth: '340px', padding: '32px 28px', textAlign: 'left',
                            animation: `floatUp 0.7s ease-out ${0.1 + ci * 0.12}s both`,
                            boxShadow: `0 8px 32px rgba(0,0,0,0.3)`,
                        }}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: `rgba(${card.glow},0.12)`, border: `1px solid rgba(${card.glow},0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' }}>{card.icon}</div>
                                <span style={{ padding: '4px 10px', borderRadius: '6px', background: `rgba(${card.glow},0.1)`, color: card.color, fontSize: '11px', fontWeight: '700', letterSpacing: '0.5px' }}>{card.badge}</span>
                            </div>
                            <h3 style={{ fontSize: '20px', fontWeight: '800', color: '#e2e8f0', marginBottom: '6px', fontFamily: "'Outfit', sans-serif" }}>{card.title}</h3>
                            <p style={{ fontSize: '12px', color: '#64748b', marginBottom: '14px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{card.subtitle}</p>
                            <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: 1.65, marginBottom: '20px' }}>{card.desc}</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '20px' }}>
                                {card.tags.map(t => (
                                    <span key={t} style={{ padding: '3px 10px', borderRadius: '5px', background: `rgba(${card.glow},0.08)`, border: `1px solid rgba(${card.glow},0.2)`, color: card.color, fontSize: '11px', fontWeight: '600' }}>{t}</span>
                                ))}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: card.color, fontWeight: '700', fontSize: '14px' }}>
                                Enter Portal <span style={{ fontSize: '16px' }}>→</span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Feature strip */}
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap', animation: 'floatUp 0.7s ease-out 0.4s both' }}>
                    {features.map((f, i) => (
                        <div key={i} className="feat-pill" style={{ display: 'flex', alignItems: 'center', gap: '7px', padding: '8px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(59,130,246,0.1)', color: '#64748b', fontSize: '13px', fontWeight: '500' }}>
                            <span>{f.icon}</span>{f.label}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
