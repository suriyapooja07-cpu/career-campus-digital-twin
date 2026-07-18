import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const CollaborateContext = createContext();

const API = axios.create({ baseURL: 'http://localhost:5000/api/collaborate' });

export const CollaborateProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('collab_token'));
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    if (token) {
      API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      API.get('/students/profile')
        .then(res => setUser(res.data.student || res.data))
        .catch(() => { setToken(null); localStorage.removeItem('collab_token'); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (token, userData) => {
    localStorage.setItem('collab_token', token);
    API.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setToken(token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('collab_token');
    delete API.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
  };

  return (
    <CollaborateContext.Provider value={{ user, token, loading, darkMode, setDarkMode, login, logout, API }}>
      {children}
    </CollaborateContext.Provider>
  );
};

export const useCollaborate = () => useContext(CollaborateContext);
export { API };
