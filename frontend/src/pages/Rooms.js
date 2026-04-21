import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { roomService } from '../services/authService';
import { getUser, isAdmin } from '../utils/helpers';

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [formData, setFormData] = useState({
    roomNumber: '',
    roomType: '',
    capacity: 1,
    availability: true,
  });
  const navigate = useNavigate();
  const location = useLocation();
  const user = getUser();
  const admin = isAdmin();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const data = await roomService.getAll();
      setRooms(data);
    } catch (error) {
      toast.error('Failed to fetch rooms');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({ ...formData, [e.target.name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await roomService.create(formData);
      toast.success('Room created successfully');
      setShowModal(false);
      setFormData({
        roomNumber: '',
        roomType: '',
        capacity: 1,
        availability: true,
      });
      fetchRooms();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to create room');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this room?')) {
      try {
        await roomService.delete(id);
        toast.success('Room deleted successfully');
        fetchRooms();
      } catch (error) {
        toast.error('Failed to delete room');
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

  const roomTypes = [...new Set(rooms.map((room) => room.roomType))];
  const filteredRooms = filterType
    ? rooms.filter((room) => room.roomType === filterType)
    : rooms;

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
          <h1>Rooms</h1>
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
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              style={{ padding: '0.5rem', border: '1px solid #ddd', borderRadius: '5px' }}
            >
              <option value="">All Room Types</option>
              {roomTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {admin && (
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                Add Room
              </button>
            )}
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Room Number</th>
                <th>Room Type</th>
                <th>Capacity</th>
                <th>Occupied</th>
                <th>Availability</th>
                {admin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredRooms.length > 0 ? (
                filteredRooms.map((room) => (
                  <tr key={room.roomId}>
                    <td>{room.roomId}</td>
                    <td>{room.roomNumber}</td>
                    <td>{room.roomType}</td>
                    <td>{room.capacity}</td>
                    <td>{room.occupiedSeats || 0}</td>
                    <td>
                      <span className={`badge ${room.availability ? 'badge-available' : 'badge-failed'}`}>
                        {room.availability ? 'Available' : 'Occupied'}
                      </span>
                    </td>
                    {admin && (
                      <td className="actions">
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(room.roomId)}
                        >
                          Delete
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">
                    No rooms found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <h2>Add Room</h2>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Room Number</label>
                  <input
                    type="text"
                    name="roomNumber"
                    value={formData.roomNumber}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Room Type</label>
                  <select
                    name="roomType"
                    value={formData.roomType}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Room Type</option>
                    <option value="Single">Single</option>
                    <option value="Double">Double</option>
                    <option value="Triple">Triple</option>
                    <option value="Four-Seater">Four-Seater</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Capacity</label>
                  <input
                    type="number"
                    name="capacity"
                    value={formData.capacity}
                    onChange={handleChange}
                    min="1"
                    max="10"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>
                    <input
                      type="checkbox"
                      name="availability"
                      checked={formData.availability}
                      onChange={handleChange}
                    />
                    Available
                  </label>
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

export default Rooms;