import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Search, LogOut, CalendarCheck, Clock, Ticket, GraduationCap, BellRing, Users } from 'lucide-react';
import './StudentPortal.css';

export default function Amrita() {
  const { user:Amrita_24BCI0215, logout, teachers, schedules, queues, bookings, activeCalls, joinQueue, bookSlot, dismissCall } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState(teachers[0]);
  
  const [bDay, setBDay] = useState('Mon');
  const [bTimeIdx, setBTimeIdx] = useState(0); 
  const [bReason, setBReason] = useState('');

  const tSchedule = schedules[selectedTeacher.id] || {};
  const timeLabels = ["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "2 PM", "3 PM", "4 PM", "5 PM", "6 PM", "7 PM"];
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const filteredTeachers = teachers.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const myQueueIdx = (queues[selectedTeacher.id] || []).findIndex(q => q.studentId === Amrita_24BCI0215.id);
  const myQueueEntry = myQueueIdx !== -1 ? queues[selectedTeacher.id][myQueueIdx] : null;

  const myBookings = bookings.filter(b => b.studentId === Amrita_24BCI0215.id);
  const myApprovedBookings = myBookings.filter(b => b.status === 'Approved');

  const incomingCall = activeCalls.find(c => c.studentId === Amrita_24BCI0215.id);

  const handleJoinQueue = () => { joinQueue(selectedTeacher.id, Amrita_24BCI0215, bReason || "General Query"); };

  const handleBook = () => {
    const status = tSchedule[bDay]?.[bTimeIdx] || 'Available';
    if (status !== 'Available') return alert("This slot is not available.");
    bookSlot(selectedTeacher.id, bDay, parseInt(bTimeIdx), Amrita_24BCI0215, bReason);
    setBReason(''); 
  };

  const handleSlotClick = (day, timeIdx) => {
    const status = tSchedule[day]?.[timeIdx] || 'Available';
    if (status === 'Available') { setBDay(day); setBTimeIdx(timeIdx); }
  };

  // --- NEW LOGIC FOR QUEUE BUTTON ---
  const isTeacherUnavailable = selectedTeacher.status === 'Busy' || selectedTeacher.status === 'Emergency Leave';
  const disableJoinQueue = myQueueEntry !== null || isTeacherUnavailable;

  let queueButtonText = 'Join Live Queue';
  if (myQueueEntry) {
    queueButtonText = 'In Queue';
  } else if (selectedTeacher.status === 'Emergency Leave') {
    queueButtonText = 'Currently on Leave';
  } else if (selectedTeacher.status === 'Busy') {
    queueButtonText = 'Teacher is Busy';
  }

  return (
    <div className="Amrita-24BCI0215">
      
      {incomingCall && (
        <div className="call-modal-overlay">
          <div className="call-modal-content">
            <div className="call-bell-icon"><BellRing size={40} color="#16a34a"/></div>
            <h2>It's your turn!</h2>
            <p className="call-desc"><strong>{incomingCall.teacherName}</strong> is ready for you now.</p>
            <div className="call-token-badge">Token #{incomingCall.token}</div>
            <button onClick={() => dismissCall(Amrita_24BCI0215.id)} className="btn-primary" style={{marginTop: '16px', fontSize: '16px'}}>
              Join Session
            </button>
          </div>
        </div>
      )}

      <header className="app-header">
        <h1 className="app-title"><GraduationCap color="#16a34a" /> Student Portal</h1>
        <div className="user-controls">
          <span className="user-greeting">Hey, {Amrita_24BCI0215?.name}! 👋</span>
          <button onClick={logout} className="logout-btn"><LogOut size={16} /> Logout</button>
        </div>
      </header>

      <div className="portal-grid">
        <div className="sidebar card">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input type="text" placeholder="Search teacher or subject..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          </div>
          <div className="teacher-list">
            {filteredTeachers.map(t => (
              <div key={t.id} onClick={() => setSelectedTeacher(t)} className={`teacher-item ${selectedTeacher.id === t.id ? 'selected' : ''}`}>
                <div className="teacher-info-row">
                  <div><h3 className="teacher-name">{t.name}</h3><p className="teacher-subject">{t.subject}</p></div>
                  <span className="teacher-rating">★ {t.rating}</span>
                </div>
                <div className="teacher-status">
                  <span className={`dot ${t.status === 'Available' ? 'green-dot' : 'red-dot'}`}></span>
                  <span className={t.status === 'Available' ? 'text-green' : 'text-red'}>{t.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="main-content">
          <div className="card teacher-header-card">
            <div>
              <h2 className="main-teacher-name">{selectedTeacher.name}</h2>
              <p className="main-teacher-details">{selectedTeacher.subject} • Status: {selectedTeacher.status}</p>
            </div>
            {/* UPDATED: Dynamic Button Text, Disabled State, and Disabled Styling */}
            <button 
              onClick={handleJoinQueue} 
              disabled={disableJoinQueue} 
              className="join-queue-btn"
              style={disableJoinQueue && !myQueueEntry ? { background: '#e2e8f0', color: '#64748b', cursor: 'not-allowed' } : {}}
            >
              <Ticket size={18} /> {queueButtonText}
            </button>
          </div>

          {myQueueEntry && (
            <div className="queue-token-card">
              <div className="token-icon"><Ticket size={32} color="#854d0e"/></div>
              <div className="token-details">
                <span className="token-label">Live Queue (Token #{myQueueEntry.token})</span>
                <span className="token-number">Position: #{myQueueIdx + 1}</span>
                <span className="token-wait" style={{marginBottom: '4px'}}>
                  <Users size={14}/> {myQueueIdx} student{myQueueIdx === 1 ? '' : 's'} ahead of you
                </span>
                <span className="token-wait"><Clock size={14}/> Estimated wait: ~{(myQueueIdx + 1) * 10} mins</span>
              </div>
            </div>
          )}

          <div className="card schedule-card">
            <h3 className="form-title"><CalendarCheck size={18}/> Weekly Availability</h3>
            <div className="table-container">
              <table className="schedule-table">
                <thead><tr><th>Time</th>{dayLabels.map(d => <th key={d}>{d}</th>)}</tr></thead>
                <tbody>
                  {timeLabels.map((time, rowIdx) => (
                    <React.Fragment key={time}>
                      {time === "2 PM" && (
                        <tr><td colSpan={6} className="lunch-row">🍽️ Lunch Break (1:20 PM - 2:00 PM)</td></tr>
                      )}
                      <tr>
                        <td className="time-label">{time}</td>
                        {dayLabels.map(day => {
                          const status = tSchedule[day]?.[rowIdx] || 'Available';
                          const isAvail = status === "Available";
                          const isSelected = bDay === day && bTimeIdx === rowIdx;
                          return (
                            <td key={day} onClick={() => handleSlotClick(day, rowIdx)} style={{cursor: isAvail ? 'pointer' : 'not-allowed'}}>
                              <div className={`status-pill ${isAvail ? 'pill-green' : 'pill-red'} ${isSelected ? 'selected-pill' : ''}`}>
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
              <div className="legend">
                 <span><div className="dot green-dot"></div> Free - click to book</span>
                 <span><div className="dot red-dot"></div> Busy</span>
              </div>
            </div>
          </div>

          <div className="card booking-card">
             <div className="form-title">
               Selected Slot: <strong>{bDay} at {timeLabels[bTimeIdx]}</strong>
             </div>
            <div className="form-group full-width">
              <textarea rows="2" placeholder="Reason for Appointment (e.g. Doubt in Chapter 5)" value={bReason} onChange={e => setBReason(e.target.value)}></textarea>
            </div>
            <div className="form-actions">
              <button onClick={handleBook} className="btn-primary">Request Appointment</button>
            </div>
          </div>

          {myApprovedBookings.map(b => {
             const t = teachers.find(x => x.id === b.teacherId);
             return (
              <div key={b.id} className="success-banner">
                <span className="confetti">🎉</span>
                <h3>Slot Booked!</h3>
                <p><strong>{t.name}</strong> — {b.day}, {timeLabels[b.timeIndex]}</p>
                <span className="success-subtext">You'll receive a notification before your session.</span>
              </div>
             )
          })}
          
          {myBookings.filter(b => b.status === 'Pending').length > 0 && (
            <div className="card">
              <h3 className="form-title">Pending Requests</h3>
              {myBookings.filter(b => b.status === 'Pending').map(b => (
                <p key={b.id} style={{fontSize: '14px', color: '#64748b'}}>
                  Requested: {teachers.find(t=>t.id===b.teacherId)?.name} for {b.day} at {timeLabels[b.timeIndex]} (Waiting for approval)
                </p>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}