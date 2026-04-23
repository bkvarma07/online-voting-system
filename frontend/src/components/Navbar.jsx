import './Navbar.css';

function Navbar() {
  const user = JSON.parse(localStorage.getItem('student'));

  return (
    <header className="navbar">
      <div className="navbar-content">
        <div className="navbar-user">
          {user ? (
            <>
              <div className="avatar" style={{backgroundColor: user.type === 'admin' ? 'var(--text-muted)' : 'var(--primary)'}}>
                {user.type === 'admin' ? 'A' : user.name.charAt(0).toUpperCase()}
              </div>
              <div className="user-info">
                <span className="user-name">
                  {user.type === 'admin' ? 'Administrator' : user.name}
                </span>
                <span className="user-email">{user.email}</span>
              </div>
            </>
          ) : (
            <span>Guest</span>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
