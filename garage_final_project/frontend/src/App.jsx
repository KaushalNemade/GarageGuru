import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import AdminDashboard from './pages/admin/AdminDashboard';
import GarageOwnerDashboard from './pages/garage/GarageOwnerDashboard';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import BillPage from './pages/BillPage';
import Landing from './pages/Landing';

import ErrorBoundary from './components/ErrorBoundary';

const PrivateRoute = ({ children, role }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <div className="p-10">Loading Authentication...</div>;

  if (!user) {
    // return <Navigate to="/login" />;
    return <div className="p-10 text-red-500">Not Logged In. <a href="/login" className="underline">Go to Login</a></div>;
  }

  if (role && user.role !== role) {
    // return <Navigate to="/" />;
    return (
      <div className="p-10 text-red-500">
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p>Required Role: {role}</p>
        <p>Your Role: {user.role}</p>
        <p>User: {JSON.stringify(user)}</p>
        <a href="/login" className="underline block mt-4">Back to Login</a>
      </div>
    );
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <ErrorBoundary>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />

            <Route path="/admin" element={
              <PrivateRoute role="ADMIN">
                <AdminDashboard />
              </PrivateRoute>
            } />

            <Route path="/garage" element={
              <PrivateRoute role="GARAGE_OWNER">
                <GarageOwnerDashboard />
              </PrivateRoute>
            } />

            <Route path="/bill/:bookingId" element={
              <PrivateRoute>
                <BillPage />
              </PrivateRoute>
            } />

            <Route path="/customer" element={
              <PrivateRoute role="CUSTOMER">
                <CustomerDashboard />
              </PrivateRoute>
            } />

            <Route path="/" element={<Landing />} />
          </Routes>
        </Router>
      </ErrorBoundary>
    </AuthProvider>
  );
}

export default App;
