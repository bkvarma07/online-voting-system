import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Vote, UserPlus } from 'lucide-react';
import api from '../api';

function Signup() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department_id: '',
    year: ''
  });
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const res = await api.get('/departments');
        setDepartments(res.data);
      } catch (err) {
        console.error("Failed to load departments", err);
      }
    };
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.department_id) {
      setError("Please select a department.");
      setLoading(false);
      return;
    }

    if (!formData.email.endsWith('@college.edu')) {
      setError("Only @college.edu emails are allowed.");
      setLoading(false);
      return;
    }

    try {
      const res = await api.post('/signup', formData);
      // Auto-login upon successful signup
      localStorage.setItem('student', JSON.stringify(res.data));
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card" style={{maxWidth: '450px'}}>
        <div className="logo-container mb-2">
          <Vote className="logo-icon" size={40} />
          <h2>CampusVote</h2>
        </div>
        <p className="text-center text-muted mb-6">Student Registration</p>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="label">Full Name</label>
            <input 
              type="text" 
              name="name"
              className="input" 
              placeholder="e.g., John Doe"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="label">College Email</label>
            <input 
              type="email" 
              name="email"
              className="input" 
              placeholder="e.g., john@college.edu"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="label">Password</label>
            <input 
              type="password" 
              name="password"
              className="input" 
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="form-group mb-0">
              <label className="label">Department</label>
              <select 
                name="department_id" 
                className="input" 
                value={formData.department_id}
                onChange={handleChange}
                required
              >
                <option value="" disabled>Select Dept</option>
                {departments.map(dept => (
                  <option key={dept.department_id} value={dept.department_id}>
                    {dept.department_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group mb-0">
              <label className="label">Year of Study</label>
              <select 
                name="year" 
                className="input" 
                value={formData.year}
                onChange={handleChange}
                required
              >
                <option value="" disabled>Select Year</option>
                <option value="1">1st Year</option>
                <option value="2">2nd Year</option>
                <option value="3">3rd Year</option>
                <option value="4">4th Year</option>
              </select>
            </div>
          </div>
          
          {error && <p className="text-danger mb-4 text-center">{error}</p>}
          
          <button type="submit" className="btn btn-primary btn-block mt-4" disabled={loading}>
            <UserPlus size={18} /> {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <div className="text-center mt-6">
            <span className="text-muted">Already have an account? </span>
            <Link to="/login" style={{color: 'var(--primary)', fontWeight: 500, textDecoration: 'none'}}>
              Log In
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Signup;
