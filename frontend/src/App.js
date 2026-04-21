import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Students from './pages/Students';
import Rooms from './pages/Rooms';
import Payments from './pages/Payments';
import Complaints from './pages/Complaints';
import { getToken, setToken, setUser } from './utils/helpers';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!getToken());

  useEffect(() => {
    const checkAuth = () => {
      setIsAuthenticated(!!getToken());
    };
    window.addEventListener('.storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  const handleLogin = (response) => {
    setToken(response.token);
    setUser({ userId: response.userId, role: response.role, name: response.name });
    setIsAuthenticated(true);
    window.location.href = '/';
  };

  return (
    <Router>
      <ToastContainer position="top-right" />
      <Routes>
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/students" element={isAuthenticated ? <Students /> : <Navigate to="/login" />} />
        <Route path="/rooms" element={isAuthenticated ? <Rooms /> : <Navigate to="/login" />} />
        <Route path="/payments" element={isAuthenticated ? <Payments /> : <Navigate to="/login" />} />
        <Route path="/complaints" element={isAuthenticated ? <Complaints /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;