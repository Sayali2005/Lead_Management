import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useLocation } from 'react-router-dom';
import './leads.css';

const API_URL = 'http://localhost:5001/api';

export default function Leads() {
    const { user } = useContext(AuthContext);
    const [leads, setLeads] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingLead, setEditingLead] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        source: 'Other',
        status: 'New',
        assignedTo: '',
    });

    const [filters, setFilters] = useState({
        search: '',
        status: '',
        assignedTo: '',
    });

    useEffect(() => {
        fetchLeads();
        fetchUsers();
    }, [filters]);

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
            setUsers(data.filter(u => u.role === 'Support Agent'));
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchLeads = async () => {
        try {
            const token = localStorage.getItem('token');
            const queryParams = new URLSearchParams();
            if (filters.search) queryParams.append('search', filters.search);
            if (filters.status) queryParams.append('status', filters.status);
            if (filters.assignedTo) queryParams.append('assignedTo', filters.assignedTo);

            const response = await fetch(`${API_URL}/leads?${queryParams}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            const data = await response.json();
            setLeads(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching leads:', error);
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const url = editingLead
                ? `${API_URL}/leads/${editingLead._id}`
                : `${API_URL}/leads`;
            const method = editingLead ? 'PUT' : 'POST';

            // Clean up formData - convert empty string to null for assignedTo
            const cleanedData = {
                ...formData,
                assignedTo: formData.assignedTo || null
            };

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(cleanedData),
            });

            if (response.ok) {
                setShowModal(false);
                setEditingLead(null);
                setFormData({
                    name: '',
                    email: '',
                    phone: '',
                    source: 'Other',
                    status: 'New',
                    assignedTo: '',
                });
                fetchLeads();
            } else {
                const errorData = await response.json();
                alert(`Error: ${errorData.message || 'Failed to save lead'}`);
            }
        } catch (error) {
            console.error('Error saving lead:', error);
            alert('Error saving lead. Please try again.');
        }
    };

    const handleEdit = (lead) => {
        setEditingLead(lead);
        setFormData({
            name: lead.name,
            email: lead.email,
            phone: lead.phone,
            source: lead.source,
            status: lead.status,
            assignedTo: lead.assignedTo?._id || '',
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this lead?')) return;

        try {
            const token = localStorage.getItem('token');
            await fetch(`${API_URL}/leads/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            fetchLeads();
        } catch (error) {
            console.error('Error deleting lead:', error);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'New': '#3b82f6',
            'Contacted': '#f59e0b',
            'Qualified': '#10b981',
            'Lost': '#ef4444',
            'Won': '#8b5cf6',
        };
        return colors[status] || '#6b7280';
    };

    const handleImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/leads/import`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
                body: formData,
            });

            const data = await response.json();
            alert(data.message);
            fetchLeads();
        } catch (error) {
            console.error('Error importing leads:', error);
            alert('Error importing leads');
        }

        e.target.value = '';
    };

    const handleExport = async () => {
        try {
            const token = localStorage.getItem('token');
            const queryParams = new URLSearchParams();
            if (filters.status) queryParams.append('status', filters.status);
            if (filters.assignedTo) queryParams.append('assignedTo', filters.assignedTo);

            const response = await fetch(`${API_URL}/leads/export?${queryParams}`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'leads.xlsx';
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting leads:', error);
            alert('Error exporting leads');
        }
    };

    if (loading) return <div className="loading">Loading...</div>;

    return (
        <div className="leads-container">
            <button className="back-button" onClick={() => window.history.back()}>
                ← Back
            </button>

            <div className="leads-header">
                <h1>Leads Management</h1>
                <div className="header-actions">
                    <label className="btn-import">
                        📥 Import Excel
                        <input
                            type="file"
                            accept=".xlsx,.xls"
                            onChange={handleImport}
                            style={{ display: 'none' }}
                        />
                    </label>
                    <button className="btn-export" onClick={handleExport}>
                        📤 Export Excel
                    </button>
                    <button className="btn-primary" onClick={() => setShowModal(true)}>
                        + Add Lead
                    </button>
                </div>
            </div>

            <div className="filters-panel">
                <input
                    type="text"
                    placeholder="Search by name, email, or phone..."
                    value={filters.search}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                    className="search-input"
                />
                <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    className="filter-select"
                >
                    <option value="">All Status</option>
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Qualified">Qualified</option>
                    <option value="Lost">Lost</option>
                    <option value="Won">Won</option>
                </select>
            </div>

            <div className="table-container">
                <table className="leads-table">
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Source</th>
                            <th>Status</th>
                            <th>Assigned To</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    
                    <tbody>
                        {leads.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="no-data">No leads found</td>
                            </tr>
                        ) : (
                            leads.map(lead => (
                                <tr key={lead._id}>
                                    <td>{lead.name}</td>
                                    <td>{lead.email}</td>
                                    <td>{lead.phone}</td>
                                    <td>{lead.source}</td>
                                    <td>
                                        <span className="status-badge" style={{ backgroundColor: getStatusColor(lead.status) }}>
                                            {lead.status}
                                        </span>
                                    </td>
                                    <td>{lead.assignedTo?.name || 'Unassigned'}</td>
                                    <td>
                                        <div className="action-buttons">
                                            <button onClick={() => handleEdit(lead)} className="btn-edit">
                                                Edit
                                            </button>
                                            {(user?.role === 'Super Admin' || user?.role === 'Sub-Admin') && (
                                                <button onClick={() => handleDelete(lead._id)} className="btn-delete">
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <h2>{editingLead ? 'Edit Lead' : 'Add New Lead'}</h2>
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
                                <label>Phone *</label>
                                <input
                                    type="tel"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Source</label>
                                <select
                                    value={formData.source}
                                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                                >
                                    <option value="Website">Website</option>
                                    <option value="LinkedIn">LinkedIn</option>
                                    <option value="Referral">Referral</option>
                                    <option value="Cold Call">Cold Call</option>
                                    <option value="Email Campaign">Email Campaign</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                >
                                    <option value="New">New</option>
                                    <option value="Contacted">Contacted</option>
                                    <option value="Qualified">Qualified</option>
                                    <option value="Lost">Lost</option>
                                    <option value="Won">Won</option>
                                </select>
                            </div>
                            {(user?.role === 'Super Admin' || user?.role === 'Sub-Admin') && (
                                <div className="form-group">
                                    <label>Assign To</label>
                                    <select
                                        value={formData.assignedTo}
                                        onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                                    >
                                        <option value="">Unassigned</option>
                                        {users.map(u => (
                                            <option key={u._id} value={u._id}>{u.name}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div className="form-buttons">
                                <button type="button" onClick={() => setShowModal(false)} className="btn-cancel">
                                    Cancel
                                </button>
                                <button type="submit" className="btn-submit">
                                    {editingLead ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
