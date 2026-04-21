import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { complaintService, studentService } from '../services/authService';
import { getUser, isAdmin, formatDate } from '../utils/helpers';

const Complaints = () => {
  const [complaints, setComplaints] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [formData, setFormData] = useState({
    studentId: '',
    description: '',
  });
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const admin = isAdmin();

  useEffect(() => {
    fetchComplaints();
    fetchStudents();
  }, []);

  const fetchComplaints = async () => {
    try {
      const data = await complaintService.getAll();
      setComplaints(data);
    } catch (error) {
      toast.error('Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const data = await studentService.getAll();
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
      };
      await complaintService.create(data);
      toast.success('Complaint submitted successfully');
      setShowModal(false);
      setFormData({ studentId: '', description: '' });
      fetchComplaints();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit complaint');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await complaintService.updateStatus(id, status);
      toast.success('Complaint status updated successfully');
      fetchComplaints();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this complaint?')) {
      try {
        await complaintService.delete(id);
        toast.success('Complaint deleted successfully');
        fetchComplaints();
      } catch (error) {
        toast.error('Failed to delete complaint');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  const filteredComplaints = filterStatus
    ? complaints.filter((c) => c.status === filterStatus)
    : complaints;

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
          <h1>Complaints</h1>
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
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              Submit Complaint
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Student</th>
                <th>Description</th>
                <th>Submitted Date</th>
                <th>Status</th>
                {admin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredComplaints.length > 0 ? (
                filteredComplaints.map((complaint) => (
                  <tr key={complaint.complaintId}>
                    <td>{complaint.complaintId}</td>
                    <td>{complaint.studentName}</td>
                    <td style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {complaint.description}
                    </td>
                    <td>{formatDate(complaint.submittedDate)}</td>
                    <td>
                      <span className={`badge badge-${complaint.status.toLowerCase()}`}>
                        {complaint.status}
                      </span>
                    </td>
                    {admin && (
                      <td className="actions">
                        {complaint.status === 'PENDING' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleUpdateStatus(complaint.complaintId, 'IN_PROGRESS')}
                          >
                            Start
                          </button>
                        )}
                        {complaint.status === 'IN_PROGRESS' && (
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleUpdateStatus(complaint.complaintId, 'RESOLVED')}
                          >
                            Resolve
                          </button>
                        )}
                        {(complaint.status === 'PENDING' || complaint.status === 'IN_PROGRESS') && (
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleUpdateStatus(complaint.complaintId, 'REJECTED')}
                          >
                            Reject
                          </button>
                        )}
                        <button
                          className="btn btn-warning btn-sm"
                          onClick={() => handleDelete(complaint.complaintId)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="no-data">
                    No complaints found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Submit Complaint</h2>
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
                  <label>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    style={{ width: '100%', padding: '0.5rem', border: '1px solid #ddd', borderRadius: '5px' }}
                    required
                  />
                </div>
                <div className="modal-actions">
                  <button type="submit" className="btn btn-primary">
                    Submit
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

export default Complaints;