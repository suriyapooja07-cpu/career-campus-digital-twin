import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ToastNotification';
import { CollaborateProvider } from './context/CollaborateContext';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import InstitutionalLanding from './pages/InstitutionalLanding';
import StudentLogin from './pages/StudentLogin';
import StudentDashboard from './pages/StudentDashboard';
import TeacherLogin from './pages/TeacherLogin';
import TeacherDashboard from './pages/TeacherDashboard';
import PersonalLanding from './pages/PersonalLanding';
import IndividualLogin from './pages/IndividualLogin';
import DigitalTwinDashboard from './pages/DigitalTwinDashboard';

const CollaborateLanding = React.lazy(() => import('./pages/collaborate/LandingPage'));
const CollaborateStudentAuth = React.lazy(() => import('./pages/collaborate/StudentAuth'));
const CollaborateFacultyAuth = React.lazy(() => import('./pages/collaborate/FacultyAuth'));
const CollaborateStudentDashboard = React.lazy(() => import('./pages/collaborate/StudentDashboard'));
const CollaborateProfileSetup = React.lazy(() => import('./pages/collaborate/ProfileSetup'));
const CollaborateProjectBrowse = React.lazy(() => import('./pages/collaborate/ProjectBrowse'));
const CollaborateProjectCreate = React.lazy(() => import('./pages/collaborate/ProjectCreate'));
const CollaborateProjectDetail = React.lazy(() => import('./pages/collaborate/ProjectDetail'));
const CollaborateTeamDashboard = React.lazy(() => import('./pages/collaborate/TeamDashboard'));
const CollaborateFacultyDashboard = React.lazy(() => import('./pages/collaborate/FacultyDashboard'));

export default function App() {
    return (
        <AuthProvider>
            <ToastProvider>
                <CollaborateProvider>
                    <Router>
                        <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-dark-950"><div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div></div>}>
                            <Routes>
                                <Route path="/" element={<LandingPage />} />
                                <Route path="/institutional" element={<InstitutionalLanding />} />
                                <Route path="/institutional/student/login" element={<StudentLogin />} />
                                <Route path="/institutional/student/dashboard" element={
                                    <ProtectedRoute role="student"><StudentDashboard /></ProtectedRoute>
                                } />
                                <Route path="/institutional/teacher/login" element={<TeacherLogin />} />
                                <Route path="/institutional/teacher/dashboard" element={
                                    <ProtectedRoute role="teacher"><TeacherDashboard /></ProtectedRoute>
                                } />
                                <Route path="/personal" element={<PersonalLanding />} />
                                <Route path="/personal/login" element={<IndividualLogin />} />
                                <Route path="/personal/dashboard" element={
                                    <ProtectedRoute role="individual"><DigitalTwinDashboard /></ProtectedRoute>
                                } />
                                <Route path="/collaborate" element={<CollaborateLanding />} />
                                <Route path="/collaborate/auth/student" element={<CollaborateStudentAuth />} />
                                <Route path="/collaborate/auth/faculty" element={<CollaborateFacultyAuth />} />
                                <Route path="/collaborate/dashboard" element={<CollaborateStudentDashboard />} />
                                <Route path="/collaborate/profile" element={<CollaborateProfileSetup />} />
                                <Route path="/collaborate/projects" element={<CollaborateProjectBrowse />} />
                                <Route path="/collaborate/projects/create" element={<CollaborateProjectCreate />} />
                                <Route path="/collaborate/projects/:id" element={<CollaborateProjectDetail />} />
                                <Route path="/collaborate/team/:id" element={<CollaborateTeamDashboard />} />
                                <Route path="/collaborate/faculty" element={<CollaborateFacultyDashboard />} />
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </React.Suspense>
                    </Router>
                </CollaborateProvider>
            </ToastProvider>
        </AuthProvider>
    );
}
