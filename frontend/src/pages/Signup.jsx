import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/signup', {
        name,
        email,
        password,
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f0e8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="premium-card" style={{ maxWidth: 460, width: '90%', textAlign: 'center' }}>
        <h1 style={{ fontSize: '34px', marginBottom: 8, background: 'linear-gradient(135deg, #3d2a1a 0%, #885633 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Join the Journey
        </h1>
        <p style={{ color: '#8b7962', marginBottom: 32 }}>Start tracking your savings today</p>
        
        {error && <p style={{ color: '#b91c1c', marginBottom: 20, padding: 12, background: '#fee2e2', borderRadius: 16 }}>{error}</p>}
        
        <form onSubmit={handleSubmit}>
          <input
            className="premium-input"
            type="text"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ marginBottom: 16 }}
          />
          <input
            className="premium-input"
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ marginBottom: 16 }}
          />
          <input
            className="premium-input"
            type="password"
            placeholder="Create password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ marginBottom: 24 }}
          />
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            Create Account
          </button>
        </form>
        
        <p style={{ marginTop: 28, color: '#8b7962' }}>
          Already have an account? <Link to="/login" style={{ color: '#885633', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;