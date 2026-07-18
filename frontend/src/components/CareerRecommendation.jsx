import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import LoadingSpinner from './LoadingSpinner';

export default function CareerRecommendation() {
    const [prediction, setPrediction] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reanalyzing, setReanalyzing] = useState(false);

    const fetchPrediction = async () => {
        try {
            const res = await api.get('/students/profile');
            const profile = res.data.profile;
            if (profile && profile.predictedDomain) {
                setPrediction({
                    topDomain: profile.predictedDomain,
                    domainConfidences: profile.domainConfidences || [],
                    placementProbability: profile.placementProbability,
                    explanation: profile.explanation,
                    careerTimeline: profile.careerTimeline || [],
                    salaryTrends: profile.salaryTrends || null,
                    skillGaps: profile.skillGaps || [],
                    roadmap: profile.roadmap || []
                });
            }
        } catch (err) {
            console.error('Fetch prediction error:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPrediction(); }, []);

    const handleReanalyze = async () => {
        setReanalyzing(true);
        try {
            const res = await api.post('/students/predict');
            setPrediction(res.data);
        } catch (err) {
            console.error('Re-analyze error:', err);
        } finally {
            setReanalyzing(false);
        }
    };

    if (loading) return <LoadingSpinner message="Loading career prediction..." />;

    const containerStyle = { padding: '24px', animation: 'fadeIn 0.5s ease-out' };

    const headerStyle = {
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px'
    };

    const h2Style = { fontSize: '24px', fontWeight: '700', color: '#f1f5f9' };

    const btnStyle = {
        background: 'linear-gradient(135deg, #0077b5, #00a0dc)', color: '#fff',
        border: 'none', borderRadius: '8px', padding: '10px 20px', fontWeight: '700',
        cursor: 'pointer', fontSize: '14px', fontFamily: "'IBM Plex Sans', sans-serif",
        opacity: reanalyzing ? 0.7 : 1
    };

    if (!prediction) {
        return (
            <div style={containerStyle}>
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎯</div>
                    <h3 style={{ color: '#f1f5f9', marginBottom: '8px' }}>No Prediction Yet</h3>
                    <p style={{ color: '#94a3b8', marginBottom: '24px' }}>Complete your profile to get AI-powered career predictions</p>
                    <button style={btnStyle} onClick={handleReanalyze} disabled={reanalyzing}>
                        {reanalyzing ? 'Analyzing...' : 'Generate Prediction'}
                    </button>
                </div>
            </div>
        );
    }

    const maxConf = Math.max(...(prediction.domainConfidences || []).map(d => d.confidence), 1);

    return (
        <div style={containerStyle}>
            <div style={headerStyle}>
                <h2 style={h2Style}>Career Prediction</h2>
                <button style={btnStyle} onClick={handleReanalyze} disabled={reanalyzing}>
                    {reanalyzing ? 'Analyzing...' : '🔄 Re-analyze'}
                </button>
            </div>

            {/* Top Domain Card */}
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px',
                padding: '40px', textAlign: 'center', marginBottom: '32px'
            }}>
                <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '2px' }}>
                    Top Predicted Domain
                </p>
                <h3 style={{ fontSize: '32px', fontWeight: '700', color: '#f1f5f9', marginBottom: '8px' }}>
                    {prediction.topDomain}
                </h3>
                <div style={{
                    fontSize: '48px', fontWeight: '700',
                    background: 'linear-gradient(135deg, #0077b5, #00a0dc)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text', marginBottom: '16px'
                }}>
                    {prediction.domainConfidences?.[0]?.confidence || 0}% Match
                </div>
                {prediction.explanation && (
                    <div style={{ background: 'rgba(0,119,181,0.1)', padding: '16px', borderRadius: '8px', border: '1px solid rgba(0,119,181,0.2)', maxWidth: '600px', margin: '0 auto', textAlign: 'left' }}>
                        <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#00a0dc', marginBottom: '8px', display: 'block' }}>💡 AI Reasoning (XAI)</span>
                        <p style={{ color: '#e2e8f0', fontSize: '14px', lineHeight: '1.5' }}>{prediction.explanation}</p>
                    </div>
                )}
            </div>

            {/* Domain Confidence Bars */}
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                padding: '24px', marginBottom: '32px'
            }}>
                <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>
                    Domain Fit & Readiness
                </h3>
                {(prediction.domainConfidences || []).map((d, i) => (
                    <div key={i} style={{ marginBottom: '16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', alignItems: 'center' }}>
                            <span style={{ color: '#f1f5f9', fontSize: '14px', fontWeight: '500' }}>{d.domain}</span>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                {d.crs !== undefined && (
                                    <span style={{ fontSize: '12px', background: '#1e293b', padding: '2px 8px', borderRadius: '4px', color: '#cbd5e1' }}>
                                        CRS: {d.crs}/10
                                    </span>
                                )}
                                <span style={{ color: '#0077b5', fontSize: '14px', fontWeight: '600', minWidth: '90px', textAlign: 'right' }}>
                                    {d.confidence}% <span style={{ fontSize: '11px', color: '#64748b', fontWeight: 'normal' }}>(out of 100%)</span>
                                </span>
                            </div>
                        </div>
                        <div style={{ height: '8px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden' }}>
                            <div style={{
                                height: '100%', borderRadius: '4px',
                                background: i === 0 ? 'linear-gradient(90deg, #0077b5, #00a0dc)' : '#334155',
                                width: `${d.confidence}%`,
                                transition: 'width 0.8s ease'
                            }} />
                        </div>
                    </div>
                ))}
            </div>

            {/* Overall Placement Probability */}
            <div style={{
                background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                padding: '24px', marginBottom: '32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
                <div>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '8px' }}>
                        Overall Placement Probability
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Based on your academic performance, test scores, and profile.</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '36px', fontWeight: '700', color: prediction.placementProbability >= 70 ? '#10b981' : prediction.placementProbability >= 40 ? '#f59e0b' : '#ef4444' }}>
                        {prediction.placementProbability || 0}%
                    </div>
                </div>
            </div>

            {/* Skill Gaps & Recommendations */}
            {prediction.skillGaps && prediction.skillGaps.length > 0 && (
                <div style={{
                    background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                    padding: '24px', marginBottom: '32px'
                }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>
                        Identified Skill Gaps
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
                        {prediction.skillGaps.map((gap, i) => (
                            <div key={i} style={{
                                background: '#020817', border: '1px solid #1e293b', borderRadius: '8px', padding: '16px', display: 'flex', alignItems: 'center'
                            }}>
                                <div style={{ flex: 1 }}>
                                    <span style={{ color: '#f1f5f9', fontWeight: '600', fontSize: '14px', display: 'block', marginBottom: '4px' }}>{gap.skill}</span>
                                    <span style={{ color: '#94a3b8', fontSize: '13px' }}>{gap.improvement || 'Recommend dedicating 3-5 hours weekly to bridge this gap.'}</span>
                                </div>
                                <span style={{
                                    padding: '4px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase',
                                    background: gap.importance === 'high' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                                    color: gap.importance === 'high' ? '#ef4444' : '#f59e0b'
                                }}>{gap.importance} Priority</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Career Timeline & Salary Trends */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                {prediction.careerTimeline && prediction.careerTimeline.length > 0 && (
                    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>Progression Timeline</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {prediction.careerTimeline.map((step, i) => (
                                <div key={i} style={{ display: 'flex', gap: '12px', position: 'relative' }}>
                                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#00a0dc', marginTop: '4px', flexShrink: 0 }} />
                                    {i !== prediction.careerTimeline.length - 1 && (
                                        <div style={{ position: 'absolute', top: '16px', left: '5px', width: '2px', height: '100%', background: '#1e293b' }} />
                                    )}
                                    <p style={{ color: '#cbd5e1', fontSize: '13px', lineHeight: '1.4', margin: 0 }}>{step}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {prediction.salaryTrends && (
                    <div style={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px' }}>
                        <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '20px' }}>Estimated Salary Trends</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#020817', padding: '16px', borderRadius: '8px', border: '1px solid #1e293b' }}>
                                <span style={{ color: '#94a3b8', fontSize: '13px' }}>Entry-Level</span>
                                <span style={{ color: '#10b981', fontWeight: '600', fontSize: '14px' }}>{prediction.salaryTrends.entry}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#020817', padding: '16px', borderRadius: '8px', border: '1px solid #1e293b' }}>
                                <span style={{ color: '#94a3b8', fontSize: '13px' }}>Mid-Level</span>
                                <span style={{ color: '#10b981', fontWeight: '600', fontSize: '14px' }}>{prediction.salaryTrends.mid}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#020817', padding: '16px', borderRadius: '8px', border: '1px solid #1e293b' }}>
                                <span style={{ color: '#94a3b8', fontSize: '13px' }}>Senior-Level</span>
                                <span style={{ color: '#10b981', fontWeight: '600', fontSize: '14px' }}>{prediction.salaryTrends.senior}</span>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Learning Roadmap */}
            {prediction.roadmap && prediction.roadmap.length > 0 && (
                <div style={{
                    background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px',
                    padding: '24px'
                }}>
                    <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#f1f5f9', marginBottom: '24px' }}>
                        Learning Roadmap
                    </h3>
                    <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                        {prediction.roadmap.map((step, i) => (
                            <div key={i} style={{
                                flex: '1 1 200px', display: 'flex', alignItems: 'flex-start', gap: '12px',
                                position: 'relative'
                            }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                                    background: 'linear-gradient(135deg, #0077b5, #00a0dc)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '14px', fontWeight: '700', color: '#fff'
                                }}>{i + 1}</div>
                                <p style={{ color: '#94a3b8', fontSize: '14px', lineHeight: '1.5' }}>{step}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
