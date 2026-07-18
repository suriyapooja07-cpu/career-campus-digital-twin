import React from 'react';

export default function LoadingSpinner({ message = 'Loading...' }) {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '20px' }}>
            <div style={{ position: 'relative', width: '56px', height: '56px' }}>
                {/* Outer ring */}
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid rgba(59,130,246,0.15)', borderTopColor: '#3b82f6', animation: 'spin 1s linear infinite' }} />
                {/* Inner ring */}
                <div style={{ position: 'absolute', inset: '8px', borderRadius: '50%', border: '2px solid rgba(16,185,129,0.15)', borderTopColor: '#10b981', animation: 'spin 0.7s linear infinite reverse' }} />
                {/* Center dot */}
                <div style={{ position: 'absolute', inset: '20px', borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#10b981)', animation: 'pulse 1s ease-in-out infinite' }} />
            </div>
            <div style={{ textAlign: 'center' }}>
                <p style={{ color: '#94a3b8', fontSize: '14px', fontWeight: '500' }}>{message}</p>
                <p style={{ color: '#64748b', fontSize: '12px', marginTop: '4px' }}>Career Twin AI is processing...</p>
            </div>
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
    );
}
