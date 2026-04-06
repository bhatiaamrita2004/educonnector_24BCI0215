import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import Login from './pages/Login';
import TeacherDashboard from './pages/TeacherDashboard';
import Amrita from './pages/Amrita_24bci0215.jsx';
import ToastContainer from './components/Toast';

const PrivateRoute = ({ children, role }) => {
  const { user } = useAppContext();
  if (!user) return <Navigate to="/" />;
  if (role && user.role !== role) return <Navigate to="/" />;
  return children;
};

export default function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/teacher/*" element={<PrivateRoute role="teacher"><TeacherDashboard /></PrivateRoute>} />
          <Route path="/student/*" element={<PrivateRoute role="student"><Amrita /></PrivateRoute>} />
        </Routes>
        <ToastContainer />
      </Router>
    </AppProvider>
  );
}