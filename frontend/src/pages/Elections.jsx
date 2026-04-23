import { useEffect, useState } from 'react';
import api from '../api';
import ElectionCard from '../components/ElectionCard';

function Elections() {
  const [elections, setElections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
    fetchElections();
  }, []);

  if (loading) return <div className="text-muted">Loading elections...</div>;

  return (
    <div>
      <h1 className="page-title">Campus Elections</h1>
      <div className="grid grid-cols-3">
        {elections.map((el) => (
          <ElectionCard key={el.election_id} election={el} />
        ))}
      </div>
      {elections.length === 0 && (
        <div className="card text-center text-muted">
          No elections found.
        </div>
      )}
    </div>
  );
}

export default Elections;
