import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/login';
import Dashboard from './pages/dashboard';
import Leads from './pages/leads';
import Users from './pages/users';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leads" element={<Leads />} />
          <Route path="/users" element={<Users />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;


// login no signup function, beacuse 1st we will assign a admin then he will create other 
// same goes on below
// then for login, register, users, logout, we have authContext where the function does the user AuthenticatorAssertionResponse
// lead or super admin -> login -> creat user or sub admin -> user
// also, when we user cannt do any operation other than just seeing the admin who created it
// crud operation to all the functions is their.
