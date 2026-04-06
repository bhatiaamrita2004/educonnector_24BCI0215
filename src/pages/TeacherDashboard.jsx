import React from 'react';
import { useAppContext } from '../context/AppContext';
import { LogOut, Clock, Calendar, User, Check, X, Bell, Ban } from 'lucide-react';
import './TeacherDashboard.css';

export default function TeacherDashboard() {
  const { user, logout, teachers, queues, schedules, bookings, updateTeacherStatus, toggleScheduleSlot, callNextInQueue, approveBooking, rejectBooking } = useAppContext();
  
  const myQueue = queues[user?.id] || [];
  const mySchedule = schedules[user?.id] || {};
  const myTeacherProfile = teachers.find(t => t.id === user?.id);
  
  const pendingRequests = bookings.filter(b => b.teacherId === user.id && b.status === 'Pending');
  const approvedRequests = bookings.filter(b => b.teacherId === user.id && b.status === 'Approved');
  
  const timeLabels = ["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM"];

  return (
    <div className="dashboard-container">
      <header className="app-header">
        <h1 className="app-title"><User color="#2563eb" /> Teacher Dashboard</h1>
        <div className="user-controls">
          <span className="user-greeting">Welcome, {user?.name}!</span>
          <button onClick={logout} className="logout-btn"><LogOut size={16} /> Logout</button>
        </div>
      </header>

      <div className="dashboard-grid">
        <div className="dashboard-left">
          
          <div className="card quick-status-card">
            <h2 className="card-title" style={{color: '#ca8a04'}}><Clock size={16} /> Quick Status</h2>
            <div className="status-list">
              <div onClick={() => updateTeacherStatus(user.id, 'Available')} className={`status-option ${myTeacherProfile?.status === 'Available' ? 'active-option' : ''}`}>
                <div className="opt-left"><span className="dot green-dot" style={{width:'16px', height:'16px'}}></span> <b>Available Now</b></div>
                <div className="opt-right">Students can book {myTeacherProfile?.status === 'Available' && <Check size={16} className="active-check"/>}</div>
              </div>
              <div onClick={() => updateTeacherStatus(user.id, 'Busy')} className={`status-option ${myTeacherProfile?.status === 'Busy' ? 'active-option' : ''}`}>
                <div className="opt-left"><span className="dot red-dot" style={{width:'16px', height:'16px'}}></span> <b>Busy</b></div>
                <div className="opt-right">Currently Unavailable {myTeacherProfile?.status === 'Busy' && <Check size={16} className="active-check"/>}</div>
              </div>
              <div onClick={() => updateTeacherStatus(user.id, 'Emergency Leave')} className={`status-option ${myTeacherProfile?.status === 'Emergency Leave' ? 'active-option' : ''}`}>
                <div className="opt-left"><Ban size={16} color="#ef4444"/> <b>Emergency Leave</b></div>
                <div className="opt-right">All slots paused {myTeacherProfile?.status === 'Emergency Leave' && <Check size={16} className="active-check"/>}</div>
              </div>
            </div>
          </div>

          <div className="card queue-card">
            <div className="queue-header">
              <h2 className="card-title">Student Queue</h2>
              <span className="queue-count">{myQueue.length} waiting</span>
            </div>
            <div className="queue-list">
              {myQueue.map((q, idx) => (
                <div key={idx} className={`queue-item ${idx === 0 ? 'active-queue' : ''}`}>
                  <div className="queue-info">
                    <span className="queue-number">#{q.token}</span>
                    <div><p className="student-name">{q.name}</p><p className="student-reason">{q.reason}</p></div>
                  </div>
                  {/* UPDATED LINE HERE: Dynamic wait time calculation */}
                  <div className="queue-time"><Clock size={14}/> {(idx + 1) * 10} min</div>
                </div>
              ))}
              {myQueue.length === 0 && <p className="empty-state">Queue is empty</p>}
            </div>
            <button onClick={() => callNextInQueue(user.id)} disabled={myQueue.length === 0} className="call-next-btn">Call Next Student</button>
          </div>
        </div>

        <div className="dashboard-right">
          
          <div className="card request-card" style={{marginBottom: '24px'}}>
             <div className="queue-header">
              <h2 className="card-title"><Bell size={16} /> Appointment Requests</h2>
              {pendingRequests.length > 0 && <span className="queue-count" style={{background: '#fef9c3', color: '#854d0e'}}>{pendingRequests.length} new</span>}
            </div>
            <div className="queue-list" style={{display: 'flex', gap: '16px', flexWrap: 'wrap', flexDirection: 'row'}}>
              {pendingRequests.map((req) => (
                <div key={req.id} className="queue-item" style={{flex: '1 1 250px', display: 'flex', flexDirection: 'column', gap: '12px'}}>
                  <div>
                    <p className="student-name">{req.studentName}</p>
                    <p className="student-reason" style={{color: '#2563eb', fontWeight:'600'}}>{req.day} @ {timeLabels[req.timeIndex]}</p>
                    <p className="student-reason">Reason: {req.reason}</p>
                  </div>
                  <div style={{display: 'flex', gap: '8px', width: '100%'}}>
                     <button onClick={() => approveBooking(req.id)} className="action-btn btn-approve"><Check size={14}/> Approve</button>
                     <button onClick={() => rejectBooking(req.id)} className="action-btn btn-reject"><X size={14}/> Reject</button>
                  </div>
                </div>
              ))}
              {pendingRequests.length === 0 && <p className="empty-state" style={{width:'100%'}}>No pending requests</p>}
            </div>
          </div>

          <div className="card request-card" style={{marginBottom: '24px'}}>
             <div className="queue-header">
              <h2 className="card-title"><Calendar size={16} /> Upcoming Approved Appointments</h2>
            </div>
            <div className="queue-list">
              {approvedRequests.map((req) => (
                <div key={req.id} className="queue-item" style={{display: 'flex', justifyContent: 'space-between'}}>
                  <div>
                    <p className="student-name">{req.studentName}</p>
                    <p className="student-reason">{req.reason}</p>
                  </div>
                  <div style={{fontWeight: '700', color: '#16a34a'}}>{req.day} @ {timeLabels[req.timeIndex]}</div>
                </div>
              ))}
              {approvedRequests.length === 0 && <p className="empty-state">No upcoming appointments</p>}
            </div>
          </div>

          <div className="card schedule-card">
            <div className="schedule-header">
              <h2 className="card-title"><Calendar size={16} /> Weekly Schedule (Click to toggle)</h2>
            </div>
            <div className="table-container">
              <table className="schedule-table">
                <thead><tr><th>Time</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th></tr></thead>
                <tbody>
                  {timeLabels.map((time, rowIdx) => (
                    <React.Fragment key={time}>
                      {time === "2 PM" && <tr><td colSpan={6} className="lunch-row">🍽️ Lunch Break (1:20 PM - 2:00 PM)</td></tr>}
                      <tr>
                        <td className="time-label">{time}</td>
                        {["Mon", "Tue", "Wed", "Thu", "Fri"].map(day => {
                          const status = mySchedule[day]?.[rowIdx] || 'Available';
                          const isAvail = status === "Available";
                          return (
                            <td key={day} onClick={() => toggleScheduleSlot(user.id, day, rowIdx)} style={{cursor: 'pointer'}}>
                              <div className={`status-pill ${isAvail ? 'pill-green' : 'pill-red'}`}>
                                <div className={`dot ${isAvail ? 'green-dot' : 'red-dot'}`}></div>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}