import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { Users, Vote, Target } from 'lucide-react';

function Dashboard() {
  const [stats, setStats] = useState({ total_elections: 0, total_candidates: 0, total_votes: 0 });
  
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/stats');
        setStats(res.data);
      } catch (err) {
        console.error("Failed to fetch stats", err);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <h1 className="page-title" style={{ fontSize: '1.75rem', marginBottom: '1.5rem', marginTop: '0.5rem' }}>Dashboard</h1>
      
      <div className="grid grid-cols-3" style={{ marginBottom: '2rem' }}>
        <div className="card flex items-center gap-4" style={{ padding: '1.75rem 1.5rem' }}>
          <div style={{ backgroundColor: '#f3e8ff', color: '#7c3aed', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Target size={26} />
          </div>
          <div>
            <h3 className="text-muted" style={{fontSize: '0.875rem', fontWeight: 500}}>Total Elections</h3>
            <h2 style={{ fontSize: '1.75rem', marginTop: '0.25rem' }}>{stats.total_elections}</h2>
          </div>
        </div>
        
        <div className="card flex items-center gap-4" style={{ padding: '1.75rem 1.5rem' }}>
          <div style={{ backgroundColor: '#e0e7ff', color: '#4f46e5', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={26} />
          </div>
          <div>
            <h3 className="text-muted" style={{fontSize: '0.875rem', fontWeight: 500}}>Total Candidates</h3>
            <h2 style={{ fontSize: '1.75rem', marginTop: '0.25rem' }}>{stats.total_candidates}</h2>
          </div>
        </div>

        <div className="card flex items-center gap-4" style={{ padding: '1.75rem 1.5rem' }}>
          <div style={{ backgroundColor: '#e0f2fe', color: '#0284c7', width: '56px', height: '56px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Vote size={26} />
          </div>
          <div>
            <h3 className="text-muted" style={{fontSize: '0.875rem', fontWeight: 500}}>Total Votes Cast</h3>
            <h2 style={{ fontSize: '1.75rem', marginTop: '0.25rem' }}>{stats.total_votes}</h2>
          </div>
        </div>
      </div>
      
      <div className="card" style={{ padding: '2.5rem 2rem' }}>
        <h2 style={{ fontSize: '1.5rem' }}>Welcome to CampusVote</h2>
        <p className="mt-4" style={{ color: '#475569', fontSize: '1rem', maxWidth: '800px', lineHeight: '1.6' }}>
          Participate in defining the future of our college. Review upcoming elections, browse candidate manifestos, and cast your vote securely.
        </p>
        <div className="mt-6">
          <Link to="/elections" className="btn-gradient" style={{ display: 'inline-flex', padding: '0.8rem 1.75rem', textDecoration: 'none' }}>
            View Elections
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
