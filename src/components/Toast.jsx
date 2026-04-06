import React from 'react';
import { useAppContext } from '../context/AppContext';
import './Toast.css';

export default function ToastContainer() {
  const { notifications } = useAppContext();
  if (notifications.length === 0) return null;
  return (
    <div className="toast-container">
      {notifications.map(note => (
        <div key={note.id} className={`toast toast-${note.type}`}>
          {note.message}
        </div>
      ))}
    </div>
  );
}