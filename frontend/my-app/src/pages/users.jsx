import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import './users.css';

const API_URL = 'http://localhost:5001/api';

export default function Users() {
    const { user } = useContext(AuthContext);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'Support Agent',
    });
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    // Check for action=add query parameter
    const location = useLocation();
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        if (params.get('action') === 'add') {
            setShowModal(true);
        }
    }, [location]);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/users`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            const data = await response.json();
            setUsers(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users:', error);
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        try {
            const token = localStorage.getItem('token');
            const url = editingUser
                ? `${API_URL}/users/${editingUser._id}`
                : `${API_URL}/users`;
            const method = editingUser ? 'PUT' : 'POST';

            // Don't send password if editing and password is empty
            const payload = { ...formData };
            if (editingUser && !formData.password) {
                delete payload.password;
            }

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                setErrorMessage(data.message || 'Operation failed');
                return;
            }

            setShowModal(false);
            setEditingUser(null);
            setFormData({
                name: '',
                email: '',
                password: '',
                role: 'Support Agent',
            });
            fetchUsers();
        } catch (error) {
            setErrorMessage('Error saving user');
            console.error('Error saving user:', error);
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
        });
        setErrorMessage('');
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/users/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            if (response.ok) {
                fetchUsers();
            } else {
                const data = await response.json();
                alert(data.message || 'Failed to delete user');
            }
        } catch (error) {
            console.error('Error deleting user:', error);
            alert('Error deleting user');
        }
    };

    const handleAddNew = () => {
        setEditingUser(null);
        setFormData({
            name: '',
            email: '',
            password: '',
            role: user?.role === 'Sub-Admin' ? 'Support Agent' : 'Support Agent',
        });
        setErrorMessage('');
        setShowModal(true);
    };

    const getRoleBadgeClass = (role) => {
        const classes = {
            'Super Admin': 'role-super-admin',
            'Sub-Admin': 'role-sub-admin',
            'Support Agent': 'role-support-agent',
        };
        return classes[role] || '';
    };

    if (loading) return <div className="loading">Loading...</div>;

    // Check if user has access
    if (user?.role !== 'Super Admin' && user?.role !== 'Sub-Admin') {
        return (
            <div className="access-denied">
                <h2>Access Denied</h2>
                <p>You don't have permission to access this page.</p>
            </div>
        );
    }

    return (
        <div className="users-container">
            <button className="back-button" onClick={() => window.history.back()}>
                ← Back
            </button>

            <div className="users-header">
                <h1>User Management</h1>
                <button className="btn-primary" onClick={handleAddNew}>
                    + Add User
                </button>
            </div>

            <div className="table-container">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Created At</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length === 0 ? (
                            <tr>
                                <td colSpan="5" className="no-data">No users found</td>
                            </tr>
                        ) : (
                            users.map(u => (
                                <tr key={u._id}>
                                    <td>{u.name}</td>
                                    <td>{u.email}</td>
                                    <td>
                                        <span className={`role-badge ${getRoleBadgeClass(u.role)}`}>
                                            {u.role}
                                        </span>
                                    </td>
                                    <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button onClick={() => handleEdit(u)} className="btn-edit">Edit</button>
                                            <button onClick={() => handleDelete(u._id)} className="btn-delete">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingUser ? 'Edit User' : 'Add New User'}</h2>

                        {errorMessage && (
                            <div className="error-message">
                                <span>⚠️</span> {errorMessage}
                            </div>
                        )}

                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label>Name *</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Email *</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Password {editingUser ? '(leave blank to keep current)' : '*'}</label>
                                <input
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    required={!editingUser}
                                />
                            </div>
                            <div className="form-group">
                                <label>Role *</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    required
                                >
                                    {user?.role === 'Super Admin' && (
                                        <>
                                            <option value="Sub-Admin">Sub-Admin</option>
                                            <option value="Support Agent">Support Agent</option>
                                        </>
                                    )}
                                    {user?.role === 'Sub-Admin' && (
                                        <option value="Support Agent">Support Agent</option>
                                    )}
                                </select>
                            </div>
                            <div className="form-buttons">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-submit">
                                    {editingUser ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
