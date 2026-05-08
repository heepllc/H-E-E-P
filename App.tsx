import React, { useState, useEffect } from 'react';
import { User } from './types';
import { store } from './store';
import Login from './components/Login';
import AdminPanel from './components/admin/AdminPanel';
import StudentPanel from './components/student/StudentPanel';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('heep_session');
    if (saved) {
      try {
        const cached = JSON.parse(saved) as User;
        const fresh = store.getUsers().find(u => u.id === cached.id);
        if (fresh) setCurrentUser(fresh);
      } catch {}
    }
    setLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('heep_session', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('heep_session');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-indigo-500" />
      </div>
    );
  }

  if (!currentUser) return <Login onLogin={handleLogin} />;
  if (currentUser.role === 'admin') return <AdminPanel currentUser={currentUser} onLogout={handleLogout} />;
  return <StudentPanel currentUser={currentUser} onLogout={handleLogout} />;
}
