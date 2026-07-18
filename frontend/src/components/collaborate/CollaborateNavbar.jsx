import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCollaborate } from '../../context/CollaborateContext';

export default function CollaborateNavbar() {
  const { user, darkMode, setDarkMode, logout } = useCollaborate();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isFaculty = user?.role === 'faculty';

  const handleLogout = () => {
    logout();
    navigate('/collaborate');
  };

  const studentLinks = [
    { label: 'Dashboard', path: '/collaborate/dashboard' },
    { label: 'Projects', path: '/collaborate/projects' },
    { label: 'Profile', path: '/collaborate/profile' },
  ];

  const facultyLinks = [
    { label: 'Analytics', path: '/collaborate/faculty' },
  ];

  const links = isFaculty ? facultyLinks : studentLinks;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/collaborate" className="flex items-center gap-2 group">
            <span className="text-2xl">🧠</span>
            <span className="text-xl font-bold gradient-text">CollaborateAI</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-all duration-200"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {/* Dark mode toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all text-white"
              title="Toggle theme"
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {user ? (
              <>
                {/* Avatar */}
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-sm font-bold">
                    {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <span className="text-sm text-white/80 font-medium">{user.name || 'User'}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium transition-all border border-red-500/30"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/collaborate/auth/student"
                className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white text-sm font-medium transition-all"
              >
                Get Started
              </Link>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg bg-white/10 text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 animate-slide-up">
            {links.map(link => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className="block px-4 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all"
              >
                {link.label}
              </Link>
            ))}
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/10">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg bg-white/10 text-white text-sm"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
              {user && (
                <button
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-sm font-medium border border-red-500/30"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
