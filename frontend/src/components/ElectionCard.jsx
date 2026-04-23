import { Link } from 'react-router-dom';
import { Calendar, Trash2 } from 'lucide-react';

function ElectionCard({ election, adminView, onDelete }) {
  const getBadgeClass = (status) => {
    switch (status) {
      case 'Upcoming': return 'badge-upcoming';
      case 'Ongoing': return 'badge-ongoing';
      case 'Completed': return 'badge-completed';
      default: return 'badge-upcoming';
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return "Not Set";
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
  };

  return (
    <div className="card flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-primary" style={{margin: 0}}>{election.election_name}</h3>
          <span className={`badge ${getBadgeClass(election.status)}`}>
            {election.status}
          </span>
        </div>
        
        <div className="text-muted mb-6" style={{ fontSize: '0.875rem' }}>
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={14} />
            <span>Opens: {formatDateTime(election.start_time || election.date)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar size={14} />
            <span>Closes: {formatDateTime(election.end_time || election.date)}</span>
          </div>
        </div>
      </div>
      
      <div className="flex gap-2 flex-col">
        {!adminView && (
          <div className="flex gap-2 w-full">
            {(election.status === 'Ongoing' || election.status === 'Upcoming') && (
              <Link to={`/voting/${election.election_id}`} className="btn btn-primary flex-1 text-center" style={{textDecoration:'none'}}>
                {election.status === 'Ongoing' ? 'Vote Now' : 'View Candidates'}
              </Link>
            )}
            {(election.status === 'Completed' || election.status === 'Ongoing') && (
              <Link to={`/results`} className="btn btn-secondary flex-1 text-center" style={{textDecoration:'none'}}>
                Results
              </Link>
            )}
          </div>
        )}
        
        {adminView && onDelete && (
          <button 
            className="btn btn-block mt-2" 
            style={{backgroundColor: '#fef2f2', color: 'var(--danger)', border: '1px solid #fecaca'}}
            onClick={() => onDelete(election.election_id, election.election_name)}
          >
            <Trash2 size={16} /> Cancel Election
          </button>
        )}
      </div>
    </div>
  );
}

export default ElectionCard;
