import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, role }) {
    const { user, token } = useAuth();

    if (!token || !user) {
        if (role === 'student') return <Navigate to="/institutional/student/login" replace />;
        if (role === 'teacher') return <Navigate to="/institutional/teacher/login" replace />;
        if (role === 'individual') return <Navigate to="/personal/login" replace />;
        return <Navigate to="/" replace />;
    }

    if (role && user.role !== role) {
        return <Navigate to="/" replace />;
    }

    return children;
}
