import { useEffect, useState } from 'react';
import api from '../api';
import ElectionCard from '../components/ElectionCard';

function AdminElections() {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [electionForm, setElectionForm] = useState({ election_name: '', start_time: '', end_time: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const fetchElections = async () => {
    try {
      const res = await api.get('/elections');
      setElections(res.data);
    } catch (err) {
      console.error("Failed to fetch elections", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchElections();
  }, []);

  const handleAddElection = async (e) => {
    e.preventDefault();
    if (new Date(electionForm.start_time) >= new Date(electionForm.end_time)) {
      setMsg({ text: 'Start time must be before end time.', type: 'danger' });
      return;
    }
    try {
      await api.post('/admin/add-election', electionForm);
      setMsg({ text: 'Election added successfully', type: 'success' });
      setElectionForm({ election_name: '', start_time: '', end_time: '' });
      fetchElections(); // Refresh the list
      setTimeout(() => setMsg({text: '', type: ''}), 3000);
    } catch (err) {
      setMsg({ text: 'Failed to add election', type: 'danger' });
    }
  };

  const handleCancelElection = async (election_id, name) => {
    const isConfirmed = window.confirm(`Are you sure you want to completely cancel and delete the election: ${name}? All candidates and votes will be permanently lost.`);
    if (!isConfirmed) return;

    try {
      await api.delete(`/admin/elections/${election_id}`);
      setMsg({ text: 'Election successfully cancelled', type: 'success' });
      fetchElections();
      setTimeout(() => setMsg({text: '', type: ''}), 3000);
    } catch (err) {
      setMsg({ text: 'Failed to cancel election', type: 'danger' });
    }
  };

  return (
    <div>
      <h1 className="page-title">Manage Elections</h1>
      
      {msg.text && (
        <div className={`card mb-6 text-${msg.type}`} style={{ backgroundColor: msg.type === 'success' ? '#f0fdf4' : '#fef2f2'}}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 mb-8">
        <div className="card">
          <h2 className="mb-4">Add New Election</h2>
          <form onSubmit={handleAddElection}>
            <div className="grid grid-cols-3 gap-4">
              <div className="form-group mb-0">
                <label className="label">Election Name</label>
                <input type="text" className="input" required value={electionForm.election_name} onChange={e => setElectionForm({...electionForm, election_name: e.target.value})} />
              </div>
              <div className="form-group mb-0">
                <label className="label">Start Time</label>
                <input type="datetime-local" className="input" required value={electionForm.start_time} onChange={e => setElectionForm({...electionForm, start_time: e.target.value})} />
              </div>
              <div className="form-group mb-0">
                <label className="label">Voting Deadline</label>
                <input type="datetime-local" className="input" required value={electionForm.end_time} onChange={e => setElectionForm({...electionForm, end_time: e.target.value})} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary mt-4">Add Election</button>
          </form>
        </div>
      </div>

      <h2 className="mb-4">Current Elections</h2>
      {loading ? (
        <div className="text-muted">Loading elections...</div>
      ) : (
        <div className="grid grid-cols-3">
          {elections.map((el) => (
            <ElectionCard key={el.election_id} election={el} adminView={true} onDelete={handleCancelElection} />
          ))}
          {elections.length === 0 && (
            <div className="card text-center text-muted" style={{ gridColumn: 'span 3' }}>
              No elections found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminElections;
