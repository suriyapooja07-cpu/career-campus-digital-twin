import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import LoadingSpinner from './LoadingSpinner';

export default function ResumeOptimizer() {
    const [resume, setResume] = useState(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [genStep, setGenStep] = useState(0);

    const genSteps = [
        '› Analyzing your profile...',
        '› Crafting your professional summary...',
        '› Optimizing for ATS...',
        '› Finalizing resume draft...'
    ];

    useEffect(() => {
        fetchResume();
    }, []);

    useEffect(() => {
        if (generating) {
            const interval = setInterval(() => {
                setGenStep(prev => (prev < genSteps.length - 1 ? prev + 1 : prev));
            }, 2500);
            return () => clearInterval(interval);
        }
    }, [generating]);

    const fetchResume = async () => {
        try {
            const res = await api.get('/students/resume');
            setResume(res.data);
        } catch (err) {
            console.error('Fetch resume error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerate = async () => {
        setGenerating(true);
        setGenStep(0);
        try {
            const res = await api.post('/students/resume/generate');
            setResume(res.data);
        } catch (err) {
            console.error('Generate resume error:', err);
        } finally {
            setGenerating(false);
        }
    };

    const handleCopy = () => {
        if (resume?.draft) {
            navigator.clipboard.writeText(resume.draft);
        }
    };

    const handlePrint = () => { window.print(); };

    if (loading) return <LoadingSpinner message="Loading resume..." />;

    const containerStyle = { padding: '24px', animation: 'fadeIn 0.5s ease-out' };

    const btnPrimary = {
        background: 'linear-gradient(135deg, #0077b5, #00a0dc)', color: '#fff',
        border: 'none', borderRadius: '8px', padding: '12px 24px', fontWeight: '700',
        cursor: 'pointer', fontSize: '14px', fontFamily: "'IBM Plex Sans', sans-serif"
    };

    const btnSecondary = {
        background: '#0f172a', border: '1px solid #1e293b', color: '#94a3b8',
        borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontSize: '13px',
        fontFamily: "'IBM Plex Sans', sans-serif"
    };

    // Generating state
    if (generating) {
        return (
            <div style={containerStyle}>
                <div style={{
                    background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px',
                    padding: '60px 40px', textAlign: 'center'
                }}>
                    <LoadingSpinner size={48} message="" />
                    <div style={{ marginTop: '24px' }}>
                        {genSteps.map((step, i) => (
                            <p key={i} style={{
                                color: i <= genStep ? '#0077b5' : '#334155',
                                fontSize: '14px', fontFamily: "'IBM Plex Mono', monospace",
                                marginBottom: '8px',
                                animation: i === genStep ? 'pulse 1.5s infinite' : 'none',
                                transition: 'color 0.3s'
                            }}>{step}</p>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    // No resume yet
    if (!resume) {
        return (
            <div style={containerStyle}>
                <div style={{
                    textAlign: 'center', padding: '80px 20px',
                    background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px'
                }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>📄</div>
                    <h3 style={{ color: '#f1f5f9', marginBottom: '8px', fontSize: '20px' }}>No Resume Yet</h3>
                    <p style={{ color: '#94a3b8', marginBottom: '32px' }}>
                        Generate an AI-optimized resume based on your profile and LinkedIn data
                    </p>
                    <button style={btnPrimary} onClick={handleGenerate}>Generate My Resume</button>
                </div>
            </div>
        );
    }

    // Resume exists
    const getScoreColor = (score) => {
        if (score >= 80) return '#10b981';
        if (score >= 60) return '#f59e0b';
        return '#ef4444';
    };

    return (
        <div style={containerStyle}>
            <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#f1f5f9', marginBottom: '24px' }}>
                Resume Builder
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px' }}>
                {/* Left - Resume preview */}
                <div style={{
                    background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                    padding: '32px', maxHeight: '70vh', overflow: 'auto'
                }}>
                    <div style={{
                        color: '#f1f5f9', fontSize: '14px', lineHeight: '1.8',
                        fontFamily: "'IBM Plex Sans', sans-serif",
                        whiteSpace: 'pre-wrap'
                    }}>
                        {resume.draft}
                    </div>
                </div>

                {/* Right - Scores & Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {/* ATS Score */}
                    <div style={{
                        background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '20px'
                    }}>
                        <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>ATS Score</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{
                                fontSize: '32px', fontWeight: '700', color: getScoreColor(resume.atsScore)
                            }}>{resume.atsScore}</span>
                            <span style={{
                                padding: '4px 10px', borderRadius: '6px', fontSize: '12px', fontWeight: '600',
                                background: `${getScoreColor(resume.atsScore)}20`,
                                color: getScoreColor(resume.atsScore)
                            }}>
                                {resume.atsScore >= 80 ? 'Excellent' : resume.atsScore >= 60 ? 'Good' : 'Needs Work'}
                            </span>
                        </div>
                    </div>

                    {/* Domain Match */}
                    <div style={{
                        background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '20px'
                    }}>
                        <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '12px' }}>Domain Match Score</p>
                        <div style={{ height: '8px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{
                                height: '100%', borderRadius: '4px',
                                background: 'linear-gradient(90deg, #0077b5, #00a0dc)',
                                width: `${resume.domainMatchScore || 0}%`,
                                transition: 'width 0.8s ease'
                            }} />
                        </div>
                        <p style={{ color: '#0077b5', fontSize: '14px', fontWeight: '600', marginTop: '8px' }}>
                            {resume.domainMatchScore}%
                        </p>
                    </div>

                    {/* Suggestions */}
                    <div style={{
                        background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '20px'
                    }}>
                        <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '12px' }}>Improvement Suggestions</p>
                        <ol style={{ paddingLeft: '18px', margin: 0 }}>
                            {(resume.suggestions || []).map((s, i) => (
                                <li key={i} style={{ color: '#f1f5f9', fontSize: '13px', marginBottom: '8px', lineHeight: '1.5' }}>
                                    {s}
                                </li>
                            ))}
                        </ol>
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <button style={btnPrimary} onClick={handleGenerate}>🔄 Regenerate</button>
                        <button style={btnSecondary} onClick={handleCopy}>📋 Copy as Text</button>
                        <button style={btnSecondary} onClick={handlePrint}>📥 Download as PDF</button>
                    </div>

                    <p style={{ color: '#64748b', fontSize: '12px', textAlign: 'center' }}>
                        Version {resume.version}
                    </p>
                </div>
            </div>
        </div>
    );
}
