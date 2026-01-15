// App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';

import RankingManagement from './pages/RankingManagement';
import LoginPage from './pages/LoginPage';
import SubmissionDetailPage from './pages/SubmissionDetailPage';

import AdminProfileSettings from './pages/AdminProfileSettings';
import Configuration from './pages/Configuration';

function App() {
  const isAuthenticated = () => {
    return !!localStorage.getItem('admin_token');
  };

  const RequireAuth = ({ children }) => {
    if (!isAuthenticated()) {
      return <Navigate to="/login" replace />;
    }
    return children;
  };

  const RedirectIfAuth = ({ children }) => {
    if (isAuthenticated()) {
      return <Navigate to="/dashboard" replace />;
    }
    return children;
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <RequireAuth>
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="configuration" element={<Configuration />} />
          <Route path="ranking-management" element={<RankingManagement />} />
         
          <Route path="profile-settings" element={<AdminProfileSettings />} />
        </Route>
        <Route path='/submission-detail/:id' element={
          <RequireAuth>
            <SubmissionDetailPage />
          </RequireAuth>
        } />
        <Route path='/login' element={<RedirectIfAuth><LoginPage /></RedirectIfAuth>} />
        <Route path='*' element={<Navigate to={isAuthenticated() ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
