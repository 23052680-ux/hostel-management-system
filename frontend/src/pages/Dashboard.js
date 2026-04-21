import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { dashboardService } from '../services/authService';
import { getUser, removeToken, formatCurrency } from '../utils/helpers';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (error) {
      toast.error('Failed to fetch dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <div className="sidebar">
        <h2>Hostel Management</h2>
        <nav>
          <Link to="/" className={isActive('/') ? 'active' : ''}>
            Dashboard
          </Link>
          <Link to="/students" className={isActive('/students') ? 'active' : ''}>
            Students
          </Link>
          <Link to="/rooms" className={isActive('/rooms') ? 'active' : ''}>
            Rooms
          </Link>
          <Link to="/payments" className={isActive('/payments') ? 'active' : ''}>
            Payments
          </Link>
          <Link to="/complaints" className={isActive('/complaints') ? 'active' : ''}>
            Complaints
          </Link>
        </nav>
      </div>
      <div className="main-content">
        <div className="header">
          <h1>Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <span className="badge">{user?.role}</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Students</h3>
            <div className="value">{stats?.totalStudents || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Students with Room</h3>
            <div className="value">{stats?.studentsWithRoom || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Total Rooms</h3>
            <div className="value">{stats?.totalRooms || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Available Rooms</h3>
            <div className="value">{stats?.availableRooms || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Total Revenue</h3>
            <div className="value">{formatCurrency(stats?.totalRevenue)}</div>
          </div>
          <div className="stat-card">
            <h3>Pending Payments</h3>
            <div className="value">{stats?.pendingPayments || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Pending Complaints</h3>
            <div className="value">{stats?.pendingComplaints || 0}</div>
          </div>
          <div className="stat-card">
            <h3>Resolved Complaints</h3>
            <div className="value">{stats?.resolvedComplaints || 0}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;