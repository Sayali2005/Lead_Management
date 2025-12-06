import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './auth.css';

export default function Signup() {
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState('Support Agent');
    const [errorMessage, setErrorMessage] = useState('');

    const submit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setErrorMessage("Passwords do not match");
            return;
        }
        try {
            await register(name, email, password, role);
            navigate('/dashboard');
        } catch (err) {
            setErrorMessage(err.message || 'Registration failed.');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <h1>Create Account</h1>
                        <p>Sign up to get started</p>
                    </div>

                    {errorMessage && (
                        <div className="error-message">
                            <span>⚠️</span> {errorMessage}
                        </div>
                    )}

                    <form onSubmit={submit} className="auth-form">
                        <div className="form-field">
                            <label htmlFor="name">Full Name</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="Enter your full name"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="role">Role</label>
                            <select
                                id="role"
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                required
                            >
                                <option value="Support Agent">Support Agent</option>
                                <option value="Sub-Admin">Sub-Admin</option>
                                <option value="Super Admin">Super Admin</option>
                            </select>
                        </div>

                        <div className="form-field">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                placeholder="Create a password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-field">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                id="confirmPassword"
                                type="password"
                                placeholder="Confirm your password"
                                value={confirmPassword}
                                onChange={e => setConfirmPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button type="submit" className="auth-button">
                            Sign Up
                        </button>
                    </form>

                    <div className="auth-footer">
                        Already have an account? <Link to="/login">Login here</Link>
                    </div>
                </div>

                <div className="auth-side">
                    <div className="auth-side-icon">🚀</div>
                    <h2>Join Us Today</h2>
                    <p>Start managing your leads effectively. Choose your role and get instant access to our powerful lead management platform.</p>
                </div>
            </div>
        </div>
    );
}
