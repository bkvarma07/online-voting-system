import { useEffect, useState } from 'react';
import api from '../api';

function AdminVotes() {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVotes = async () => {
    try {
      const res = await api.get('/admin/votes');
      setVotes(res.data);
    } catch (err) {
      console.error("Failed to fetch votes audit log", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVotes();
  }, []);

  return (
    <div>
      <h1 className="page-title">Vote Audit Log</h1>
      <p className="text-muted mb-6">Global record of all votes cast across all elections.</p>
      
      {loading ? (
        <div className="text-muted">Loading audit log...</div>
      ) : (
        <div className="card" style={{padding: '0', overflow: 'hidden'}}>
          <table style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left'}}>
            <thead style={{backgroundColor: 'var(--secondary)', borderBottom: '1px solid var(--border)'}}>
              <tr>
                <th style={{padding: '1rem'}}>Vote ID</th>
                <th style={{padding: '1rem'}}>Time</th>
                <th style={{padding: '1rem'}}>Student</th>
                <th style={{padding: '1rem'}}>Election</th>
                <th style={{padding: '1rem'}}>Voted For</th>
                <th style={{padding: '1rem'}}>Position</th>
              </tr>
            </thead>
            <tbody>
              {votes.map((vote, idx) => (
                <tr key={vote.vote_id} style={{borderBottom: idx === votes.length - 1 ? 'none' : '1px solid var(--border)'}}>
                  <td style={{padding: '1rem', color: 'var(--text-muted)'}}>#{vote.vote_id}</td>
                  <td style={{padding: '1rem', fontSize: '0.875rem'}}>{new Date(vote.vote_time).toLocaleString()}</td>
                  <td style={{padding: '1rem', fontWeight: 500}}>{vote.student_name}</td>
                  <td style={{padding: '1rem'}}>{vote.election_name}</td>
                  <td style={{padding: '1rem', fontWeight: 500, color: 'var(--primary)'}}>{vote.candidate_name}</td>
                  <td style={{padding: '1rem'}}><span className="badge badge-ongoing">{vote.position}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
          {votes.length === 0 && (
            <div className="text-center text-muted p-4 py-8">
              No votes have been cast yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminVotes;
