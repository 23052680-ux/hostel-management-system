import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

import { toast } from 'react-toastify';
import { paymentService } from '../services/authService';
import { getUser, isAdmin, formatDate, formatCurrency } from '../utils/helpers';

const Payments = () => {
  const [payments, setPayments] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [formData, setFormData] = useState({
    studentId: '',
    amount: '',
    status: 'PENDING',
  });
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const admin = isAdmin();

  useEffect(() => {
    fetchPayments();
    fetchStudents();
  }, []);

  const fetchPayments = async () => {
    try {
      const data = await paymentService.getAll();
      setPayments(data);
    } catch (error) {
      toast.error('Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const data = await import('../services/authService').then(m => m.studentService.getAll());
      setStudents(data);
    } catch (error) {
      console.error('Failed to fetch students');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...formData,
        studentId: parseInt(formData.studentId),
        amount: parseFloat(formData.amount),
      };
      await paymentService.create(data);
      toast.success('Payment created successfully');
      setShowModal(false);
      setFormData({ studentId: '', amount: '', status: 'PENDING' });
      fetchPayments();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create payment');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await paymentService.updateStatus(id, status);
      toast.success('Payment status updated successfully');
      fetchPayments();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const filteredPayments = filterStatus
    ? payments.filter((p) => p.status === filterStatus)
    : payments;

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
          <h1>Payments</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}</span>
            <span className="badge">{user?.role}</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </div>

        <div className="table-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              style={{ padding: '0.5rem', border: '1px solid #ddd', borderRadius: '5px' }}
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="FAILED">Failed</option>
            </select>
            {admin && (
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                Add Payment
              </button>
            )}
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
                {admin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length > 0 ? (
                filteredPayments.map((payment) => (
                  <tr key={payment.paymentId}>
                    <td>{payment.paymentId}</td>
                    <td>{payment.studentName}</td>
                    <td>{formatCurrency(payment.amount)}</td>
                    <td>{formatDate(payment.paymentDate)}</td>
                    <td>
                      <span className={`badge badge-${payment.status.toLowerCase()}`}>
                        {payment.status}
                      </span>
                    </td>
                    {admin && (
                      <td className="actions">
                        {payment.status === 'PENDING' && (
                          <>
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleUpdateStatus(payment.paymentId, 'COMPLETED')}
                            >
                              Mark Complete
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleUpdateStatus(payment.paymentId, 'FAILED')}
                            >
                              Mark Failed
                            </button>
                          </>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No payments found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Add Payment</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Student</label>
                  <select
                    name="studentId"
                    value={formData.studentId}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Student</option>
                    {students.map((student) => (
                      <option key={student.studentId} value={student.studentId}>
                        {student.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount</label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    required
                  />
                </div>
                <div className="modal-actions">
                  <button type="submit" className="btn btn-primary">
                    Save
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Payments;