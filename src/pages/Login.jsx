import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { BookOpen, User, GraduationCap, Lock, Mail, Eye } from 'lucide-react';
import './Login.css';

export default function Login() {
  const [role, setRole] = useState('student');
  // 1. Set initial states to empty strings
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAppContext();
  const navigate = useNavigate();

  const handleRoleChange = (newRole) => {
    setRole(newRole);
    // 2. Clear fields when switching roles instead of auto-filling
    setEmail('');
    setPassword('');
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const success = login(email, password, role);
    if (success) navigate(role === 'teacher' ? '/teacher' : '/student');
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="icon-header"><BookOpen className="book-icon" size={40} /></div>
        <h2>Welcome Back!</h2>
        <p className="subtitle">Sign in to continue learning</p>

        <div className="role-selector-label">I am a...</div>
        <div className="role-selector">
          <button type="button" onClick={() => handleRoleChange('teacher')} className={`role-btn ${role === 'teacher' ? 'active' : ''}`}>
            <User className="role-icon" size={28} /><span>Teacher</span>
          </button>
          <button type="button" onClick={() => handleRoleChange('student')} className={`role-btn ${role === 'student' ? 'active' : ''}`}>
            <GraduationCap className="role-icon" size={28} /><span>Student</span>
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label>Email / Student ID</label>
            <div className="input-wrapper">
              <Mail className="input-icon" size={18} />
              <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Enter your email" />
            </div>
          </div>
          <div className="input-group">
            <label>Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={18} />
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password" />
              <Eye className="input-icon-right" size={18} />
            </div>
          </div>
          <div className="form-options">
            <label className="checkbox-label"><input type="checkbox" /> Remember me</label>
            <a href="#" className="forgot-link">Forgot password?</a>
          </div>
          <button type="submit" className="submit-btn">Login as {role === 'teacher' ? 'Teacher' : 'Student'}</button>
        </form>
      </div>
    </div>
  );
}