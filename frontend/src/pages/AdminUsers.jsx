import { useEffect, useState } from 'react';
import api from '../api';
import { Trash2 } from 'lucide-react';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/students');
      setUsers(res.data);
    } catch (err) {
      console.error("Failed to fetch students", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDeleteUser = async (student_id, name) => {
    const isConfirmed = window.confirm(`Are you sure you want to permanently delete the voter: ${name}? This will remove all their votes.`);
    if (!isConfirmed) return;

    try {
      await api.delete(`/admin/students/${student_id}`);
      setMsg({ text: 'Voter successfully deleted', type: 'success' });
      fetchUsers();
      setTimeout(() => setMsg({text: '', type: ''}), 3000);
    } catch (err) {
      setMsg({ text: 'Failed to delete voter', type: 'danger' });
    }
  };

  return (
    <div>
      <h1 className="page-title">Manage Voters</h1>
      <p className="text-muted mb-6">View all registered students and remove accounts if necessary.</p>
      
      {msg.text && (
        <div className={`card mb-6 text-${msg.type}`} style={{ backgroundColor: msg.type === 'success' ? '#f0fdf4' : '#fef2f2'}}>
          {msg.text}
        </div>
      )}

      {loading ? (
        <div className="text-muted">Loading voters...</div>
      ) : (
        <div className="card" style={{padding: '0', overflow: 'hidden'}}>
          <table style={{width: '100%', borderCollapse: 'collapse', textAlign: 'left'}}>
            <thead style={{backgroundColor: 'var(--secondary)', borderBottom: '1px solid var(--border)'}}>
              <tr>
                <th style={{padding: '1rem'}}>ID</th>
                <th style={{padding: '1rem'}}>Name</th>
                <th style={{padding: '1rem'}}>Email</th>
                <th style={{padding: '1rem'}}>Department</th>
                <th style={{padding: '1rem'}}>Year</th>
                <th style={{padding: '1rem', textAlign: 'right'}}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, idx) => (
                <tr key={user.student_id} style={{borderBottom: idx === users.length - 1 ? 'none' : '1px solid var(--border)'}}>
                  <td style={{padding: '1rem'}}>{user.student_id}</td>
                  <td style={{padding: '1rem', fontWeight: 500}}>{user.name}</td>
                  <td style={{padding: '1rem'}}>{user.email}</td>
                  <td style={{padding: '1rem'}}>{user.department_name || '-'}</td>
                  <td style={{padding: '1rem'}}>{user.year || '-'}</td>
                  <td style={{padding: '1rem', textAlign: 'right'}}>
                    <button 
                      onClick={() => handleDeleteUser(user.student_id, user.name)}
                      className="btn" 
                      style={{padding: '0.5rem', backgroundColor: '#fef2f2', color: 'var(--danger)', border: '1px solid #fecaca'}}
                      title="Delete User"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center text-muted p-4 py-8">
              No registered voters found.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
