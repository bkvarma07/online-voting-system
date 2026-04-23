import { useEffect, useState } from 'react';
import api from '../api';
import { FileCheck, Vote as VoteIcon } from 'lucide-react';

function MyVote() {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const user = JSON.parse(localStorage.getItem('student'));

  useEffect(() => {
    const fetchVotes = async () => {
      try {
        const res = await api.get(`/student/votes/${user.student_id}`);
        setVotes(res.data);
      } catch (err) {
        console.error("Failed to fetch votes", err);
      } finally {
        setLoading(false);
      }
    };
    if (user && user.student_id) {
      fetchVotes();
    } else {
      setLoading(false);
    }
  }, [user]);

  if (loading) return <div className="text-muted">Loading your voting history...</div>;

  return (
    <div>
      <h1 className="page-title">My Votes</h1>
      <p className="text-muted mb-6">Here is a record of all the elections you have participated in.</p>

      {votes.length === 0 ? (
        <div className="card text-center text-muted">
          <VoteIcon size={48} className="mx-auto mb-4" style={{marginLeft: 'auto', marginRight: 'auto', display: 'block', opacity: 0.5}} />
          <p>You have not voted in any elections yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2">
          {votes.map((vote, idx) => (
            <div key={idx} className="card flex items-start gap-4 border-l-4" style={{borderLeftColor: 'var(--primary)', borderLeftWidth: '4px'}}>
              <div className="avatar" style={{backgroundColor: '#eff6ff', color: 'var(--primary)'}}>
                <FileCheck size={24} />
              </div>
              <div className="w-full">
                <div className="flex justify-between items-center mb-2">
                  <h3 style={{margin: 0}}>{vote.election_name}</h3>
                  <span className="badge badge-completed">{vote.status}</span>
                </div>
                <div className="mt-2 text-sm">
                  <div className="flex justify-between mb-1">
                    <span className="text-muted">You voted for:</span>
                    <span style={{fontWeight: 600}}>{vote.candidate_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Position:</span>
                    <span>{vote.position}</span>
                  </div>
                  <div className="flex justify-between mt-2 pt-2" style={{borderTop: '1px solid var(--border)'}}>
                    <span className="text-muted" style={{fontSize: '0.8rem'}}>Date:</span>
                    <span style={{fontSize: '0.8rem'}}>{new Date(vote.vote_time).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MyVote;
