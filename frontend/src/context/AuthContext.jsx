import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);

    const login = useCallback((userData, authToken) => {
        setUser(userData);
        setToken(authToken);
        api.defaults.headers.common['Authorization'] = `Bearer ${authToken}`;
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
        delete api.defaults.headers.common['Authorization'];
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
