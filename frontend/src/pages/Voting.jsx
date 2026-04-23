import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import CandidateCard from '../components/CandidateCard';
import { FileCheck } from 'lucide-react';

function Voting() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [election, setElection] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  
  const user = JSON.parse(localStorage.getItem('student'));

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch election details
        const elRes = await api.get('/elections');
        const currentElection = elRes.data.find(e => e.election_id === parseInt(id));
        setElection(currentElection);

        // Fetch candidates
        const candRes = await api.get(`/candidates/${id}`);
        setCandidates(candRes.data);

        // Check if user has already voted
        if (user && user.student_id) {
          const votesRes = await api.get(`/student/votes/${user.student_id}`);
          const previousVoteForThisElection = votesRes.data.find(v => v.election_name === currentElection?.election_name);
          if (previousVoteForThisElection) {
            setHasVoted(true);
          }
        }
      } catch (err) {
        setError('Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  const handleVote = async () => {
    if (!selectedCandidate || hasVoted) return;
    
    try {
      setError('');
      await api.post('/vote', {
        student_id: user.student_id,
        candidate_id: selectedCandidate,
        election_id: id
      });
      setSuccess('Your vote has been cast successfully!');
      setTimeout(() => navigate('/results'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit vote. Have you already voted?');
    }
  };

  if (loading) return <div className="text-muted">Loading...</div>;
  if (!election) return <div className="text-danger">Election not found</div>;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="page-title" style={{marginBottom: 0}}>{election.election_name} - Voting</h1>
        <span className={`badge badge-${election.status.toLowerCase()}`}>{election.status}</span>
      </div>

      {hasVoted ? (
        <div className="card text-center mb-6 py-8" style={{backgroundColor: '#eff6ff', borderColor: '#bfdbfe'}}>
          <FileCheck size={48} className="mx-auto mb-4" style={{marginLeft: 'auto', marginRight: 'auto', display: 'block', color: 'var(--primary)'}} />
          <h2 className="mb-2">You Have Already Voted!</h2>
          <p className="text-muted">Thank you for participating in this election. Your vote is securely recorded.</p>
          <button className="btn btn-primary mt-6" onClick={() => navigate('/results')}>View Results</button>
        </div>
      ) : election.status === 'Completed' ? (
        <div className="card text-center mb-6 py-8" style={{backgroundColor: '#fef2f2', borderColor: '#fecaca'}}>
          <FileCheck size={48} className="mx-auto mb-4" style={{marginLeft: 'auto', marginRight: 'auto', display: 'block', color: 'var(--danger)'}} />
          <h2 className="mb-2 text-danger">Voting Deadline Has Passed</h2>
          <p className="text-muted">The deadline for this election has officially passed. No more votes can be cast.</p>
          <button className="btn btn-secondary mt-6" onClick={() => navigate('/results')}>View Results</button>
        </div>
      ) : election.status === 'Upcoming' ? (
        <div className="card text-center mb-6 py-8" style={{backgroundColor: '#f8fafc', borderColor: '#cbd5e1'}}>
          <FileCheck size={48} className="mx-auto mb-4" style={{marginLeft: 'auto', marginRight: 'auto', display: 'block', color: 'var(--muted)'}} />
          <h2 className="mb-2 text-muted">Voting Has Not Started</h2>
          <p className="text-muted">This election has not yet reached its start time. Feel free to review the candidates below!</p>
        </div>
      ) : (
        <>
          {error && <div className="card text-danger mb-6" style={{backgroundColor: '#fef2f2', borderColor: '#f87171'}}>{error}</div>}
          {success && <div className="card text-success mb-6" style={{backgroundColor: '#f0fdf4', borderColor: '#4ade80'}}>{success}</div>}

          <div className="grid grid-cols-2">
            {candidates.map(cand => (
              <CandidateCard 
                key={cand.candidate_id} 
                candidate={cand} 
                isSelected={selectedCandidate === cand.candidate_id}
                onSelect={setSelectedCandidate}
                electionStatus={election.status}
              />
            ))}
          </div>

          {candidates.length === 0 && (
            <div className="card text-center text-muted">No candidates available for this election.</div>
          )}

          {election.status === 'Ongoing' && candidates.length > 0 && (
            <div className="mt-6 flex justify-end">
              <button 
                className="btn btn-primary" 
                onClick={handleVote} 
                disabled={!selectedCandidate || !!success}
              >
                Confirm Vote
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Voting;
