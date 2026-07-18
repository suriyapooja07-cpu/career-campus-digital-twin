import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function Navbar({ title }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const getInitials = (name) => {
        if (!name) return '?';
        return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    };

    const handleLogout = () => { logout(); navigate('/'); };

    return (
        <nav style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0 24px', height: '56px',
            background: 'rgba(6,12,24,0.95)', backdropFilter: 'blur(20px)',
            borderBottom: '1px solid rgba(59,130,246,0.12)',
            position: 'sticky', top: 0, zIndex: 100,
        }}>
            {/* Left */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => navigate('/')}>
                <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'linear-gradient(135deg, #3b82f6, #10b981)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '800', color: '#fff', flexShrink: 0 }}>CT</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '14px', color: '#64748b' }}>Career Twin</span>
                    {title && <>
                        <span style={{ color: 'rgba(59,130,246,0.3)', fontSize: '14px' }}>/</span>
                        <span style={{ fontSize: '14px', fontWeight: '600', color: '#e2e8f0' }}>{title}</span>
                    </>}
                </div>
            </div>

            {/* Right */}
            {user && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ textAlign: 'right', display: 'none' }}>
                        <p style={{ fontSize: '13px', fontWeight: '600', color: '#e2e8f0' }}>{user.name}</p>
                        <p style={{ fontSize: '11px', color: '#64748b', textTransform: 'capitalize' }}>{user.role}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '13px', color: '#64748b' }}>{user.name}</span>
                        <div style={{ width: '32px', height: '32px', borderRadius: '9px', background: 'linear-gradient(135deg, rgba(59,130,246,0.3), rgba(16,185,129,0.3))', border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '700', color: '#60a5fa' }}>
                            {getInitials(user.name)}
                        </div>
                        <button onClick={handleLogout} style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', padding: '5px 14px', borderRadius: '7px', cursor: 'pointer', fontSize: '12px', fontWeight: '600', fontFamily: 'inherit', transition: 'all 0.2s' }}
                            onMouseEnter={e => { e.target.style.background = 'rgba(239,68,68,0.16)'; }}
                            onMouseLeave={e => { e.target.style.background = 'rgba(239,68,68,0.08)'; }}>
                            Logout
                        </button>
                    </div>
                </div>
            )}
        </nav>
    );
}
