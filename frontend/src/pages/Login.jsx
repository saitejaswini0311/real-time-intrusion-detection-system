
import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Shield } from 'lucide-react';

// Backend API URL
const API_BASE =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isRegister, setIsRegister] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const endpoint = isRegister
      ? '/api/auth/signup'
      : '/api/auth/login';

    try {
      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
          role: 'Admin'
        }),
      });

      const data = await res.json();

      if (res.ok) {
        if (isRegister) {
          setIsRegister(false);
          setError('Registration successful. Please login.');
        } else {
          login(data.token, data.user);
          navigate('/');
        }
      } else {
        setError(data.message || 'Authentication failed');
      }
    } catch (err) {
      console.error('Connection error:', err);
      setError(
        'Server connection error. Please check your backend.'
      );
    }
  };

  return (
    <div className="login-container">
      <div className="login-card glass-panel">

        <div className="login-header">
          <Shield className="logo-icon neon-text" size={48} />
          <h1 className="neon-text">NEXUS IDS</h1>
          <p>Secure Intrusion Detection System</p>
        </div>

        {error && (
          <div
            className={`alert ${
              error.includes('successful')
                ? 'alert-success'
                : 'alert-error'
            }`}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="btn-primary">
            {isRegister
              ? 'Register System Admin'
              : 'Access System'}
          </button>

        </form>

        <div className="login-footer">
          <p>
            {isRegister
              ? 'Already have access? '
              : 'New node? '}

            <span
              className="link-text"
              onClick={() => setIsRegister(!isRegister)}
            >
              {isRegister
                ? 'Login here'
                : 'Register here'}
            </span>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Login;
