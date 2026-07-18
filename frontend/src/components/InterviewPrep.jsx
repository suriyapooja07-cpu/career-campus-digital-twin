import React, { useState } from 'react';
import api from '../utils/api';
import LoadingSpinner from './LoadingSpinner';

const DOMAINS = [
    'Software Development', 'Data Science', 'Machine Learning', 'Web Development',
    'Cybersecurity', 'Cloud Computing', 'Mobile Development', 'DevOps',
    'Database Administration', 'AI/NLP'
];

export default function InterviewPrep() {
    const [domain, setDomain] = useState(DOMAINS[0]);
    const [questions, setQuestions] = useState(null);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState('technical');
    const [expanded, setExpanded] = useState({});
    const [bookmarked, setBookmarked] = useState({});
    const [loadStep, setLoadStep] = useState(0);

    const loadSteps = [
        '› Preparing technical questions...', '› Generating aptitude challenges...',
        '› Crafting HR scenarios...', '› Compiling expert answers...'
    ];

    const handleLoad = async () => {
        setLoading(true);
        setLoadStep(0);
        const interval = setInterval(() => {
            setLoadStep(prev => prev < loadSteps.length - 1 ? prev + 1 : prev);
        }, 2000);
        try {
            const res = await api.get(`/students/interview?domain=${encodeURIComponent(domain)}`);
            setQuestions(res.data);
            setExpanded({});
        } catch (err) {
            console.error('Interview load error:', err);
        } finally {
            clearInterval(interval);
            setLoading(false);
        }
    };

    const toggleExpand = (key) => setExpanded(prev => ({ ...prev, [key]: !prev[key] }));
    const toggleBookmark = (key) => setBookmarked(prev => ({ ...prev, [key]: !prev[key] }));

    const containerStyle = { padding: '24px', animation: 'fadeIn 0.5s ease-out' };

    const pillStyle = (active) => ({
        padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer',
        fontSize: '13px', fontWeight: '500', fontFamily: "'IBM Plex Sans', sans-serif",
        background: active ? 'linear-gradient(135deg, #0077b5, #00a0dc)' : '#0f172a',
        color: active ? '#fff' : '#94a3b8',
        border: active ? 'none' : '1px solid #1e293b',
        transition: 'all 0.2s'
    });

    const tabStyle = (active) => ({
        padding: '10px 24px', border: 'none', cursor: 'pointer',
        fontSize: '14px', fontWeight: '600', fontFamily: "'IBM Plex Sans', sans-serif",
        background: 'none', color: active ? '#0077b5' : '#64748b',
        borderBottom: active ? '2px solid #0077b5' : '2px solid transparent',
        transition: 'all 0.2s'
    });

    const btnPrimary = {
        background: 'linear-gradient(135deg, #0077b5, #00a0dc)', color: '#fff',
        border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: '700',
        cursor: 'pointer', fontSize: '14px', fontFamily: "'IBM Plex Sans', sans-serif"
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
                                animation: i === loadStep ? 'pulse 1.5s infinite' : 'none'
                            }}>{step}</p>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    const renderQuestions = (items, prefix) => {
        if (!items || items.length === 0) return <p style={{ color: '#64748b' }}>No questions available.</p>;

        const sorted = [...items].map((q, i) => ({ ...q, origIdx: i }));
        sorted.sort((a, b) => {
            const bm_a = bookmarked[`${prefix}-${a.origIdx}`] ? 1 : 0;
            const bm_b = bookmarked[`${prefix}-${b.origIdx}`] ? 1 : 0;
            return bm_b - bm_a;
        });

        return sorted.map((q) => {
            const key = `${prefix}-${q.origIdx}`;
            const isExpanded = expanded[key];
            const isBookmarked = bookmarked[key];
            return (
                <div key={key} style={{
                    background: '#020817', border: '1px solid #1e293b', borderRadius: '8px',
                    marginBottom: '8px', overflow: 'hidden'
                }}>
                    <div
                        onClick={() => toggleExpand(key)}
                        style={{
                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            padding: '14px 16px', cursor: 'pointer'
                        }}
                    >
                        <span style={{ color: '#f1f5f9', fontSize: '14px', flex: 1 }}>{q.question}</span>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                            <span
                                onClick={(e) => { e.stopPropagation(); toggleBookmark(key); }}
                                style={{ cursor: 'pointer', fontSize: '16px', color: isBookmarked ? '#f59e0b' : '#334155' }}
                            >★</span>
                            <span style={{ color: '#64748b', fontSize: '12px' }}>{isExpanded ? '▲' : '▼'}</span>
                        </div>
                    </div>
                    {isExpanded && (
                        <div style={{
                            padding: '16px', borderTop: '1px solid #1e293b',
                            borderLeft: '3px solid #0077b5', background: '#0f172a'
                        }}>
                            <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.7', whiteSpace: 'pre-wrap' }}>
                                {q.answer}
                            </p>
                        </div>
                    )}
                </div>
            );
        });
    };

    return (
        <div style={containerStyle}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9', marginBottom: '24px' }}>
                Interview Preparation
            </h2>

            {/* Domain selector */}
            <div style={{
                display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px'
            }}>
                {DOMAINS.map(d => (
                    <button key={d} style={pillStyle(domain === d)}
                        onClick={() => setDomain(d)}>{d}</button>
                ))}
            </div>

            <button style={btnPrimary} onClick={handleLoad}>
                {questions ? '🔄 Generate New Set' : '📋 Load Questions'}
            </button>

            {/* Questions */}
            {questions && (
                <div style={{ marginTop: '24px' }}>
                    <div style={{
                        display: 'flex', borderBottom: '1px solid #1e293b', marginBottom: '20px'
                    }}>
                        {['technical', 'aptitude', 'hr'].map(tab => (
                            <button key={tab} style={tabStyle(activeTab === tab)}
                                onClick={() => setActiveTab(tab)}>
                                {tab === 'technical' ? `Technical (${(questions.technical || []).length})` :
                                    tab === 'aptitude' ? `Aptitude (${(questions.aptitude || []).length})` :
                                        `HR (${(questions.hr || []).length})`}
                            </button>
                        ))}
                    </div>
                    {renderQuestions(questions[activeTab], activeTab)}
                </div>
            )}
        </div>
    );
}
