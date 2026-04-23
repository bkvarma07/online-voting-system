function CandidateCard({ candidate, isSelected, onSelect, electionStatus }) {
  const canVote = electionStatus === 'Ongoing';

  return (
    <div 
      className={`card ${isSelected ? 'candidate-selected' : ''}`} 
      style={{
        cursor: canVote ? 'pointer' : 'default',
        borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
        boxShadow: isSelected ? '0 0 0 2px var(--primary)' : 'var(--shadow)',
        opacity: (!canVote && !isSelected) ? 0.7 : 1
      }}
      onClick={() => canVote && onSelect(candidate.candidate_id)}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="avatar">
            {candidate.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 style={{ margin: 0 }}>{candidate.name}</h3>
            <span className="text-muted" style={{ fontSize: '0.8rem' }}>{candidate.department_name}</span>
          </div>
        </div>
        
        {canVote && (
          <div style={{
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: isSelected ? 'var(--primary)' : 'transparent'
          }}>
            {isSelected && <div style={{width:'10px', height:'10px', backgroundColor:'white', borderRadius:'50%'}}></div>}
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="label">Position:</div>
        <p style={{ fontWeight: 600, color: 'var(--text)' }}>{candidate.position}</p>
      </div>

      <div className="mt-4">
        <div className="label">Manifesto:</div>
        <p className="text-muted" style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
          "{candidate.manifesto}"
        </p>
      </div>
    </div>
  );
}

export default CandidateCard;
