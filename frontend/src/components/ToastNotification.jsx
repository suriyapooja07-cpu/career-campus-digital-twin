import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

const TOAST_COLORS = {
    success: '#10b981',
    error: '#ef4444',
    info: '#0077b5'
};

function Toast({ id, message, type, onRemove }) {
    const [exiting, setExiting] = React.useState(false);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            setExiting(true);
            setTimeout(() => onRemove(id), 300);
        }, 4000);
        return () => clearTimeout(timer);
    }, [id, onRemove]);

    const style = {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '14px 20px',
        background: '#0f172a',
        border: `1px solid ${TOAST_COLORS[type] || TOAST_COLORS.info}`,
        borderLeft: `4px solid ${TOAST_COLORS[type] || TOAST_COLORS.info}`,
        borderRadius: '8px',
        color: '#f1f5f9',
        fontSize: '14px',
        fontFamily: "'IBM Plex Sans', sans-serif",
        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
        opacity: exiting ? 0 : 1,
        transform: exiting ? 'translateX(20px)' : 'translateX(0)',
        transition: 'opacity 0.3s, transform 0.3s',
        animation: 'slideIn 0.3s ease-out',
        maxWidth: '400px',
        wordBreak: 'break-word'
    };

    const iconMap = { success: '✓', error: '✕', info: 'ℹ' };

    const iconStyle = {
        width: '24px',
        height: '24px',
        borderRadius: '50%',
        background: TOAST_COLORS[type] || TOAST_COLORS.info,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px',
        fontWeight: '700',
        flexShrink: 0
    };

    return (
        <div style={style}>
            <div style={iconStyle}>{iconMap[type] || 'ℹ'}</div>
            <span>{message}</span>
        </div>
    );
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'info') => {
        const id = Date.now() + Math.random();
        setToasts(prev => [...prev, { id, message, type }]);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const containerStyle = {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <div style={containerStyle}>
                {toasts.map(t => (
                    <Toast key={t.id} id={t.id} message={t.message} type={t.type} onRemove={removeToast} />
                ))}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within a ToastProvider');
    return context;
}
