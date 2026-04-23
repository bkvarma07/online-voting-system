import { useEffect, useState } from 'react';
import api from '../api';
import { Trash2 } from 'lucide-react';

function AdminCandidates() {
  const [candidates, setCandidates] = useState([]);
  const [students, setStudents] = useState([]);
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [candidateForm, setCandidateForm] = useState({ student_id: '', election_id: '', position: '', manifesto: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });

  const fetchData = async () => {
    try {
      const candRes = await api.get('/candidates');
      setCandidates(candRes.data);
      
      const studRes = await api.get('/admin/students');
      setStudents(studRes.data);

      const elecRes = await api.get('/elections');
      setElections(elecRes.data);
    } catch (err) {
      console.error("Failed to fetch data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCandidate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/add-candidate', candidateForm);
      setMsg({ text: 'Candidate added successfully', type: 'success' });
      setCandidateForm({ student_id: '', election_id: '', position: '', manifesto: '' });
      fetchData();
      setTimeout(() => setMsg({text: '', type: ''}), 3000);
    } catch (err) {
      setMsg({ text: err.response?.data?.error || 'Failed to add candidate', type: 'danger' });
    }
  };

  const handleDeleteCandidate = async (candidate_id, name) => {
    const isConfirmed = window.confirm(`Are you sure you want to remove candidate: ${name}? This action cannot be undone.`);
    if (!isConfirmed) return;

    try {
      await api.delete(`/admin/candidates/${candidate_id}`);
      setMsg({ text: 'Candidate successfully removed', type: 'success' });
      fetchData();
      setTimeout(() => setMsg({text: '', type: ''}), 3000);
    } catch (err) {
      setMsg({ text: 'Failed to delete candidate', type: 'danger' });
    }
  };

  return (
    <div>
      <h1 className="page-title">Manage Candidates</h1>
      
      {msg.text && (
        <div className={`card mb-6 text-${msg.type}`} style={{ backgroundColor: msg.type === 'success' ? '#f0fdf4' : '#fef2f2'}}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 mb-8">
        <div className="card">
          <h2 className="mb-4">Add Candidate</h2>
          <form onSubmit={handleAddCandidate} className="grid grid-cols-2 gap-4">
            <div className="form-group mb-0">
              <label className="label">Select Student</label>
              <select className="input" required value={candidateForm.student_id} onChange={e => setCandidateForm({...candidateForm, student_id: e.target.value})}>
                <option value="" disabled>-- Choose a Student --</option>
                {students.map(s => (
                  <option key={s.student_id} value={s.student_id}>{s.name} ({s.email})</option>
                ))}
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="label">Select Election</label>
              <select className="input" required value={candidateForm.election_id} onChange={e => setCandidateForm({...candidateForm, election_id: e.target.value})}>
                <option value="" disabled>-- Choose an Election --</option>
                {elections.map(e => (
                  <option key={e.election_id} value={e.election_id}>{e.election_name}</option>
                ))}
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="label">Position</label>
              <input type="text" className="input" required value={candidateForm.position} onChange={e => setCandidateForm({...candidateForm, position: e.target.value})} />
            </div>
            <div className="form-group mb-0" style={{gridColumn: 'span 2'}}>
              <label className="label">Manifesto</label>
              <textarea className="input" rows="3" required value={candidateForm.manifesto} onChange={e => setCandidateForm({...candidateForm, manifesto: e.target.value})}></textarea>
            </div>
            <div style={{gridColumn: 'span 2'}}>
              <button type="submit" className="btn btn-primary mt-2">Add Candidate</button>
            </div>
          </form>
        </div>
      </div>

      <h2 className="mb-4">Registered Candidates</h2>
      {loading ? (
        <div className="text-muted">Loading candidates...</div>
      ) : (
        <div className="card" style={{padding: '0', overflow: 'hidden'}}>
          <table style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left'}}>
            <thead style={{backgroundColor: 'var(--secondary)', borderBottom: '1px solid var(--border)'}}>
              <tr>
                <th style={{padding: '1rem'}}>ID</th>
                <th style={{padding: '1rem'}}>Name</th>
                <th style={{padding: '1rem'}}>Election</th>
                <th style={{padding: '1rem'}}>Position</th>
                <th style={{padding: '1rem', textAlign: 'right'}}>Action</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((cand, idx) => (
                <tr key={cand.candidate_id} style={{borderBottom: idx === candidates.length - 1 ? 'none' : '1px solid var(--border)'}}>
                  <td style={{padding: '1rem'}}>{cand.candidate_id}</td>
                  <td style={{padding: '1rem', fontWeight: 500}}>{cand.name}</td>
                  <td style={{padding: '1rem'}}>{cand.election_name}</td>
                  <td style={{padding: '1rem'}}>{cand.position}</td>
                  <td style={{padding: '1rem', textAlign: 'right'}}>
                    <button 
                      onClick={() => handleDeleteCandidate(cand.candidate_id, cand.name)}
                      className="btn" 
                      style={{padding: '0.5rem', backgroundColor: '#fef2f2', color: 'var(--danger)', border: '1px solid #fecaca'}}
                      title="Remove Candidate"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {candidates.length === 0 && (
            <div className="text-center text-muted p-4 py-8">
              No candidates registered yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminCandidates;
