import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Vote, BarChart3, LogOut, Users, UserCog, FileText, FileCheck, CheckSquare } from 'lucide-react';
import './Sidebar.css';

function Sidebar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('student'));

  const handleLogout = () => {
    localStorage.removeItem('student');
    navigate('/login');
  };

  const studentNavItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Elections', path: '/elections', icon: <Vote size={20} /> },
    { name: 'My Vote', path: '/my-vote', icon: <FileCheck size={20} /> },
    { name: 'Results', path: '/results', icon: <BarChart3 size={20} /> },
  ];

  const adminNavItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Elections', path: '/admin/elections', icon: <Vote size={20} /> },
    { name: 'Candidates', path: '/admin/candidates', icon: <Users size={20} /> },
    { name: 'Voters', path: '/admin/voters', icon: <UserCog size={20} /> },
    { name: 'Votes', path: '/admin/votes', icon: <FileText size={20} /> },
    { name: 'Results', path: '/results', icon: <BarChart3 size={20} /> },
  ];

  const navItems = user?.type === 'admin' ? adminNavItems : studentNavItems;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <CheckSquare className="logo-icon" size={28} />
        <h2>CampusVote</h2>
      </div>
      
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink 
            key={item.name} 
            to={item.path} 
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-link logout-btn" onClick={handleLogout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
