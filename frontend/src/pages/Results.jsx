import { useEffect, useState } from 'react';
import api from '../api';
import { Trophy } from 'lucide-react';

function Results() {
  const [elections, setElections] = useState([]);
  const [selectedElectionId, setSelectedElectionId] = useState('');
  const [selectedElection, setSelectedElection] = useState(null);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const res = await api.get('/elections');
        const completedOrOngoing = res.data.filter(e => e.status !== 'Upcoming');
        setElections(completedOrOngoing);
      } catch (err) {
        console.error("Failed to fetch elections for results", err);
      } finally {
        setLoading(false);
      }
    };
    fetchElections();
  }, []);

  const handleElectionChange = async (e) => {
    const election_id = parseInt(e.target.value);
    setSelectedElectionId(election_id);
    try {
      setResults(null);
      const res = await api.get(`/results/${election_id}`);
      setResults(res.data);
      const el = elections.find(el => el.election_id === election_id);
      setSelectedElection(el);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div className="text-muted">Loading...</div>;

  return (
    <div>
      <h1 className="page-title">Election Results</h1>
      
      <div className="grid grid-cols-1 mb-6">
        <div className="form-group">
          <label className="label">Select an Election to view results:</label>
          <select 
            className="input" 
            value={selectedElectionId} 
            onChange={handleElectionChange}
          >
            <option value="" disabled>-- Choose an Election --</option>
            {elections.map(el => (
              <option key={el.election_id} value={el.election_id}>
                {el.election_name} ({el.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {results && (
        <div className="card">
          <div className="flex justify-between items-center mb-6" style={{borderBottom: '1px solid var(--border)', paddingBottom: '1rem'}}>
            <h2 style={{margin: 0}}>{selectedElection?.election_name}</h2>
            {results.winner && (
              <div className="flex items-center gap-2 text-primary" style={{fontWeight: 700}}>
                <Trophy size={24} />
                Leading / Winner: {results.winner}
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {results.results.map((r, idx) => (
              <div key={r.candidate_id} className="flex justify-between items-center p-4" style={{
                backgroundColor: idx === 0 && r.vote_count > 0 ? '#eff6ff' : 'var(--secondary)', 
                borderRadius: '8px',
                border: idx === 0 && r.vote_count > 0 ? '1px solid #bfdbfe' : '1px solid transparent'
              }}>
                <div>
                  <h3 className="mb-1">{r.name}</h3>
                  <span className="badge badge-ongoing">{r.position}</span>
                </div>
                <div className="text-right">
                  <div style={{fontSize: '1.5rem', fontWeight: 600, color: 'var(--text)'}}>
                    {r.vote_count}
                  </div>
                  <div className="text-muted" style={{fontSize: '0.8rem'}}>votes</div>
                </div>
              </div>
            ))}
            {results.results.length === 0 && (
              <p className="text-muted text-center">No votes cast yet or no candidates.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Results;
