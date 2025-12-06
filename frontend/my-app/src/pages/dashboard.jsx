import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import './dashboard.css';

const API_URL = 'http://localhost:5001/api';

export default function Dashboard() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalLeads: 0,
        newLeads: 0,
        qualifiedLeads: 0,
        totalUsers: 0,
        myLeads: 0,
    });

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');

            // Fetch leads
            const leadsResponse = await fetch(`${API_URL}/leads`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            const leads = await leadsResponse.json();

            const newLeads = leads.filter(l => l.status === 'New').length;
            const qualifiedLeads = leads.filter(l => l.status === 'Qualified').length;

            // Fetch users (only for admins)
            let totalUsers = 0;
            if (user?.role === 'Super Admin' || user?.role === 'Sub-Admin') {
                const usersResponse = await fetch(`${API_URL}/users`, {
                    headers: { 'Authorization': `Bearer ${token}` },
                });
                const users = await usersResponse.json();
                totalUsers = users.length;
            }

            setStats({
                totalLeads: leads.length,
                newLeads,
                qualifiedLeads,
                totalUsers,
                myLeads: leads.length,
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>Lead Manager</h2>
                </div>
                <nav className="sidebar-nav">
                    <Link to="/dashboard" className="active">Dashboard</Link>
                    <Link to="/leads">Leads</Link>
                    {(user?.role === 'Super Admin' || user?.role === 'Sub-Admin') && <Link to="/users">Users</Link>}
                </nav>
                <div className="sidebar-footer">
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </aside>
            <main className="main-content">
                <header className="top-bar">
                    <h2>Dashboard</h2>
                    <div className="user-info">
                        <span>{user?.name} &nbsp; </span>
                        <span className={`role-badge role-${user?.role?.toLowerCase().replace(' ', '-')}`}>
                            {user?.role}
                        </span>
                    </div>
                </header>

                <div className="content-area">
                    <button className="back-button" onClick={() => window.history.back()}>
                        ← Back
                    </button>

                    {/* Super Admin Dashboard */}
                    {user?.role === 'Super Admin' && (
                        <>
                            <h3>Super Admin Overview</h3>
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <h3>Total Users</h3>
                                    <div className="stat-value">{stats.totalUsers}</div>
                                    <p>All system users</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Total Leads</h3>
                                    <div className="stat-value">{stats.totalLeads}</div>
                                    <p>All leads in system</p>
                                </div>
                                <div className="stat-card">
                                    <h3>New Leads</h3>
                                    <div className="stat-value">{stats.newLeads}</div>
                                    <p>Awaiting contact</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Qualified Leads</h3>
                                    <div className="stat-value">{stats.qualifiedLeads}</div>
                                    <p>Ready for conversion</p>
                                </div>
                            </div>

                            <div className="quick-actions">
                                <h3>Quick Actions</h3>
                                <div className="action-buttons-grid">
                                    <Link to="/leads" className="action-btn">
                                        <span className="action-icon">📊</span>
                                        <span>View All Leads</span>
                                    </Link>
                                    <Link to="/leads?action=add" className="action-btn primary-btn">
                                        <span className="action-icon">➕</span>
                                        <span>Add New Lead</span>
                                    </Link>
                                    <Link to="/users" className="action-btn">
                                        <span className="action-icon">👥</span>
                                        <span>Manage Users</span>
                                    </Link>
                                    <Link to="/users?action=add" className="action-btn primary-btn">
                                        <span className="action-icon">➕</span>
                                        <span>Add New User</span>
                                    </Link>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Sub-Admin Dashboard */}
                    {user?.role === 'Sub-Admin' && (
                        <>
                            <h3>Sub-Admin Overview</h3>
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <h3>Support Agents</h3>
                                    <div className="stat-value">{stats.totalUsers}</div>
                                    <p>Agents you manage</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Total Leads</h3>
                                    <div className="stat-value">{stats.totalLeads}</div>
                                    <p>All leads</p>
                                </div>
                                <div className="stat-card">
                                    <h3>New Leads</h3>
                                    <div className="stat-value">{stats.newLeads}</div>
                                    <p>Need assignment</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Qualified</h3>
                                    <div className="stat-value">{stats.qualifiedLeads}</div>
                                    <p>High priority</p>
                                </div>
                            </div>

                            <div className="quick-actions">
                                <h3>Quick Actions</h3>
                                <div className="action-buttons-grid">
                                    <Link to="/users" className="action-btn">
                                        <span className="action-icon">👥</span>
                                        <span>Manage Agents</span>
                                    </Link>
                                    <Link to="/leads" className="action-btn">
                                        <span className="action-icon">📊</span>
                                        <span>Assign Leads</span>
                                    </Link>
                                </div>
                            </div>
                        </>
                    )}

                    {/* Support Agent Dashboard */}
                    {user?.role === 'Support Agent' && (
                        <>
                            <h3>My Dashboard</h3>
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <h3>My Leads</h3>
                                    <div className="stat-value">{stats.myLeads}</div>
                                    <p>Assigned to me</p>
                                </div>
                                <div className="stat-card">
                                    <h3>New Leads</h3>
                                    <div className="stat-value">{stats.newLeads}</div>
                                    <p>Need to contact</p>
                                </div>
                                <div className="stat-card">
                                    <h3>Qualified</h3>
                                    <div className="stat-value">{stats.qualifiedLeads}</div>
                                    <p>Ready to close</p>
                                </div>
                            </div>

                            <div className="quick-actions">
                                <h3>Quick Actions</h3>
                                <div className="action-buttons-grid">
                                    <Link to="/leads" className="action-btn">
                                        <span className="action-icon">📋</span>
                                        <span>View My Leads</span>
                                    </Link>
                                </div>
                            </div>

                            <div className="agent-tips">
                                <h3>💡 Tips for Success</h3>
                                <ul>
                                    <li>Contact new leads within 24 hours</li>
                                    <li>Update lead status after each interaction</li>
                                    <li>Add notes to track conversation history</li>
                                    <li>Follow up on qualified leads regularly</li>
                                </ul>
                            </div>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
