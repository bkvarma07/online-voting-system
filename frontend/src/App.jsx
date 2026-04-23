import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Elections from './pages/Elections';
import Voting from './pages/Voting';
import Results from './pages/Results';
import MyVote from './pages/MyVote';
import AdminElections from './pages/AdminElections';
import AdminCandidates from './pages/AdminCandidates';
import AdminVotes from './pages/AdminVotes';
import AdminUsers from './pages/AdminUsers';

const PrivateRoute = ({ children, requireAdmin = false }) => {
  const user = JSON.parse(localStorage.getItem('student'));
  if (!user) return <Navigate to="/login" />;
  
  if (requireAdmin && user.type !== 'admin') {
    return <Navigate to="/" />;
  }
  
  return children;
};

const Layout = ({ children }) => (
  <div className="app-container">
    <Sidebar />
    <div className="flex-col w-full">
      <Navbar />
      <main className="main-content">
        {children}
      </main>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        <Route path="/" element={
          <PrivateRoute>
            <Layout><Dashboard /></Layout>
          </PrivateRoute>
        } />
        
        <Route path="/elections" element={
          <PrivateRoute>
            <Layout><Elections /></Layout>
          </PrivateRoute>
        } />
        
        <Route path="/voting/:id" element={
          <PrivateRoute>
            <Layout><Voting /></Layout>
          </PrivateRoute>
        } />
        
        <Route path="/results" element={
          <PrivateRoute>
            <Layout><Results /></Layout>
          </PrivateRoute>
        } />

        <Route path="/my-vote" element={
          <PrivateRoute>
            <Layout><MyVote /></Layout>
          </PrivateRoute>
        } />
        
        {/* Admin Routes */}
        <Route path="/admin/elections" element={
          <PrivateRoute requireAdmin={true}>
            <Layout><AdminElections /></Layout>
          </PrivateRoute>
        } />

        <Route path="/admin/candidates" element={
          <PrivateRoute requireAdmin={true}>
            <Layout><AdminCandidates /></Layout>
          </PrivateRoute>
        } />

        <Route path="/admin/voters" element={
          <PrivateRoute requireAdmin={true}>
            <Layout><AdminUsers /></Layout>
          </PrivateRoute>
        } />

        <Route path="/admin/votes" element={
          <PrivateRoute requireAdmin={true}>
            <Layout><AdminVotes /></Layout>
          </PrivateRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
