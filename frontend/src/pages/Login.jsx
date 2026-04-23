import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckSquare, User, ShieldCheck, Mail, Key } from 'lucide-react';
import api from '../api';

function Login() {
  const [role, setRole] = useState('student'); // 'student' or 'admin'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (role === 'student' && !email.endsWith('@college.edu')) {
      setError("Only @college.edu emails are allowed.");
      return;
    }

    try {
      if (role === 'student') {
        const res = await api.post('/login', { email, password });
        localStorage.setItem('student', JSON.stringify(res.data));
        navigate('/');
      } else {
        const res = await api.post('/admin/login', { email, password });
        localStorage.setItem('student', JSON.stringify(res.data));
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="auth-wrapper login-bg">
      <div className="card auth-card login-card">
        <div className="logo-container">
          <CheckSquare className="logo-icon" size={32} />
          <h2>CampusVote</h2>
        </div>

        <div className="role-toggle mb-6">
          <button 
            type="button"
            className={`toggle-btn ${role === 'student' ? 'active' : ''}`}
            onClick={() => { setRole('student'); setError(''); }}
          >
            <User size={16} /> Student Portal
          </button>
          <button 
            type="button"
            className={`toggle-btn ${role === 'admin' ? 'active' : ''}`}
            onClick={() => { setRole('admin'); setError(''); }}
          >
            <ShieldCheck size={16} /> Admin Portal
          </button>
        </div>
        
        <p className="text-center font-medium mb-4" style={{ fontWeight: 500, fontSize: '0.95rem' }}>Log in to cast your vote</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="label">
              {role === 'student' ? 'Student Email' : 'Admin Email'}
            </label>
            <div className="input-with-icon">
              <Mail className="input-icon" size={18} />
              <input 
                type="email" 
                className="input pl-10 bg-muted" 
                placeholder={role === 'student' ? "e.g., john@college.edu" : "e.g., admin@college.edu"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>
          
          <div className="form-group mt-4">
            <label className="label">Password</label>
            <div className="input-with-icon">
              <Key className="input-icon" size={18} />
              <input 
                type="password" 
                className="input pl-10 bg-muted" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          {error && <p className="text-danger mb-4 mt-4 text-center">{error}</p>}
          
          <button type="submit" className="btn-gradient btn-block mt-6">
            Login as {role === 'student' ? 'Student' : 'Admin'}
          </button>

          {role === 'student' && (
            <div className="text-center mt-6 text-sm">
              <span className="text-muted">Don't have an account? </span>
              <a href="/signup" style={{color: '#64748b', fontWeight: 600, textDecoration: 'none'}}>
                Sign Up here
              </a>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default Login;
