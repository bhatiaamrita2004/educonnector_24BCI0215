import React, { createContext, useState, useContext } from 'react';

const AppContext = createContext();

const DUMMY_USERS = [
  { id: 1, email: "teacher1@test.com", password: "1234", role: "teacher", name: "Prof. James Carter" },
  { id: 101, email: "student1@test.com", password: "1234", role: "student", name: "Amrita-24BCI0215" },
  { id: 102, email: "student2@test.com", password: "1234", role: "student", name: "Alex Johnson" }
];

const INITIAL_TEACHERS = [
  { id: 1, name: "Prof. James Carter", subject: "Physics", status: "Available", rating: 4.7 },
  { id: 2, name: "Ms. Priya Sharma", subject: "Chemistry", status: "Busy", rating: 4.8 },
  { id: 3, name: "Mr. David Lee", subject: "English", status: "Emergency Leave", rating: 4.5 },
];

const generateSchedule = (pattern) => {
  const base = ["Available", "Available", "Available", "Available", "Available", "Available", "Available", "Available", "Available", "Available", "Available"];
  return base.map((slot, idx) => pattern.includes(idx) ? "Busy" : "Available");
};

const INITIAL_SCHEDULES = {
  1: {
    "Mon": generateSchedule([1, 4, 7]), "Tue": generateSchedule([0, 3, 5]),
    "Wed": generateSchedule([2, 8]), "Thu": generateSchedule([1, 2, 9]), "Fri": generateSchedule([4, 5, 10])
  },
  2: {
    "Mon": generateSchedule([0, 1, 2]), "Tue": generateSchedule([3, 4, 5]),
    "Wed": generateSchedule([6, 7, 8]), "Thu": generateSchedule([0, 9, 10]), "Fri": generateSchedule([2, 4, 6])
  },
  3: {
    "Mon": generateSchedule([1, 3, 5, 7]), "Tue": generateSchedule([2, 4, 6, 8]),
    "Wed": generateSchedule([0, 1, 9, 10]), "Thu": generateSchedule([2, 3, 4]), "Fri": generateSchedule([5, 6, 7, 8])
  }
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [schedules, setSchedules] = useState(INITIAL_SCHEDULES);
  const [queues, setQueues] = useState({}); 
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [tokenCounter, setTokenCounter] = useState(1); 
  
  // NEW: State to track which students are currently being called
  const [activeCalls, setActiveCalls] = useState([]);

  const notify = (message, type = 'info') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 3000);
  };

  const login = (email, password, role) => {
    const validUser = DUMMY_USERS.find(u => u.email === email && u.password === password && u.role === role);
    if (validUser) {
      setUser(validUser);
      notify(`Welcome back, ${validUser.name}!`, 'success');
      return true;
    }
    notify('Invalid credentials. Check email, password, and role.', 'error');
    return false;
  };
  
  const logout = () => { setUser(null); notify('Logged out successfully.'); };

  const updateTeacherStatus = (teacherId, status) => {
    setTeachers(prev => prev.map(t => t.id === teacherId ? { ...t, status } : t));
    notify(`Status updated to ${status}`, 'info');
  };

  const toggleScheduleSlot = (teacherId, day, timeIndex) => {
    setSchedules(prev => {
      const ts = { ...(prev[teacherId] || {}) };
      const ds = [...(ts[day] || Array(11).fill("Available"))];
      ds[timeIndex] = ds[timeIndex] === 'Available' ? 'Busy' : 'Available';
      ts[day] = ds;
      return { ...prev, [teacherId]: ts };
    });
  };

  const joinQueue = (teacherId, student, reason) => {
    const tQueue = queues[teacherId] || [];
    if (tQueue.find(q => q.studentId === student.id)) {
      notify('You are already in this queue!', 'error');
      return false;
    }
    const newToken = tokenCounter;
    setTokenCounter(c => c + 1);
    const newEntry = { token: newToken, studentId: student.id, name: student.name, reason };
    setQueues(prev => ({ ...prev, [teacherId]: [...tQueue, newEntry] }));
    notify(`Joined queue! Token #${newToken}`, 'success');
    return true;
  };

  const callNextInQueue = (teacherId) => {
    const tQueue = queues[teacherId] || [];
    if (tQueue.length === 0) { notify('Queue is empty', 'error'); return; }
    
    const nextStudent = tQueue[0];
    const callingTeacher = teachers.find(t => t.id === teacherId);
    
    // Remove student from queue
    setQueues(prev => ({ ...prev, [teacherId]: tQueue.slice(1) }));
    
    // NEW: Add to active calls list so the student sees it when they log in
    setActiveCalls(prev => [...prev, { 
      studentId: nextStudent.studentId, 
      teacherName: callingTeacher.name, 
      token: nextStudent.token 
    }]);
    
    notify(`Called ${nextStudent.name} (Token #${nextStudent.token})`, 'success');
  };

  // NEW: Acknowledge and dismiss the call popup
  const dismissCall = (studentId) => {
    setActiveCalls(prev => prev.filter(c => c.studentId !== studentId));
  };

  const bookSlot = (teacherId, day, timeIndex, student, reason) => {
    const isBooked = bookings.some(b => b.teacherId === teacherId && b.day === day && b.timeIndex === timeIndex && b.status !== 'Rejected');
    if (isBooked) { notify('Slot is already booked or requested!', 'error'); return false; }
    
    setBookings(prev => [...prev, { 
      id: Date.now(), teacherId, day, timeIndex, 
      studentId: student.id, studentName: student.name, reason, status: 'Pending' 
    }]);
    
    notify('Appointment requested successfully!', 'success');
    return true;
  };

  const approveBooking = (bookingId) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'Approved' } : b));
    
    setSchedules(prev => {
      const ts = { ...(prev[booking.teacherId] || {}) };
      const ds = [...(ts[booking.day] || Array(11).fill("Available"))];
      ds[booking.timeIndex] = 'Busy';
      ts[booking.day] = ds;
      return { ...prev, [booking.teacherId]: ts };
    });

    notify(`Appointment with ${booking.studentName} approved.`, 'success');
  };

  const rejectBooking = (bookingId) => {
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: 'Rejected' } : b));
    notify('Appointment request rejected.', 'info');
  };

  return (
    <AppContext.Provider value={{ 
      user, teachers, schedules, queues, bookings, notifications, activeCalls,
      login, logout, updateTeacherStatus, toggleScheduleSlot, joinQueue, callNextInQueue, dismissCall, bookSlot,
      approveBooking, rejectBooking
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);