
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import api from '../services/api';
import { Appointment, AppointmentStatus, MedicalRecord } from '../types';
import { Calendar, Users, Clipboard, CheckCircle, XCircle, FilePlus, X, Bell, HeartPulse, RefreshCw, ChevronRight, MessageCircle, Circle } from 'lucide-react';
import ChatHub from '../components/ChatHub';

const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { socket, isConnected } = useSocket(user?.email, 'doctor');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [newApptAlert, setNewApptAlert] = useState<string | null>(null);
  
  const [showModal, setShowModal] = useState(false);
  const [targetPatient, setTargetPatient] = useState<{name: string, email: string} | null>(null);
  const [activeChat, setActiveChat] = useState<{email: string, name: string} | null>(null);

  const [recordForm, setRecordForm] = useState({
    recordType: 'Prescription',
    diagnosis: '',
    treatment: '',
    meds: ''
  });

  const fetchAppointments = useCallback(async (isSilent = false) => {
    if (!user?.email) return;
    try {
      if (!isSilent) setLoading(true);
      else setRefreshing(true);
      
      let apiList: Appointment[] = [];
      try {
        const res = await api.get(`/appointments/doctor/${user.email}`);
        apiList = res.data.data || [];
      } catch (e) { /* Silent Network Fallback */ }
      
      const localSync = JSON.parse(localStorage.getItem('local_appointments') || '[]')
        .filter((a: any) => a.doctorEmail === user.email);
      
      const allAppts = [...apiList, ...localSync];
      const uniqueAppts = Array.from(new Map(allAppts.map(item => [item._id, item])).values());

      setAppointments(uniqueAppts.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()));
    } catch (err) {
      console.warn('Sync Protocol Interrupted. Operating in Local Node.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.email]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  useEffect(() => {
    if (!socket) return;
    socket.on('new_appointment', (newAppt: any) => {
      setAppointments(prev => [newAppt, ...prev]);
      setNewApptAlert(`Incoming reservation from ${newAppt.patientName}`);
      setTimeout(() => setNewApptAlert(null), 8000);
    });

    socket.on('receive_direct_message', (msg: any) => {
      if (activeChat?.email !== msg.senderEmail) {
         setNewApptAlert(`New message from patient ${msg.senderName}`);
         setTimeout(() => setNewApptAlert(null), 8000);
      }
    });

    return () => {
      socket.off('new_appointment');
      socket.off('receive_direct_message');
    };
  }, [socket, activeChat]);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    try {
      setAppointments(prev => prev.map(a => a._id === id ? { ...a, status } : a));
      await api.put(`/appointments/${id}`, { status, updatedBy: user?.username });
      
      const localSync = JSON.parse(localStorage.getItem('local_appointments') || '[]');
      const updatedLocal = localSync.map((a: any) => a._id === id ? { ...a, status } : a);
      localStorage.setItem('local_appointments', JSON.stringify(updatedLocal));
    } catch (err) { 
      // Ensure state is updated locally regardless
      const localSync = JSON.parse(localStorage.getItem('local_appointments') || '[]');
      const updatedLocal = localSync.map((a: any) => a._id === id ? { ...a, status } : a);
      localStorage.setItem('local_appointments', JSON.stringify(updatedLocal));
    }
  };

  const createRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPatient || !user) return;
    
    const medications = recordForm.meds.split(',').map(m => ({
      name: m.trim(),
      dosage: '1 Tab',
      frequency: 'Stat',
      duration: '7 Days'
    }));

    const newRecord: MedicalRecord = {
      _id: `rec_${Date.now()}`,
      patientEmail: targetPatient.email,
      doctorName: user.username,
      doctorEmail: user.email,
      recordType: recordForm.recordType,
      diagnosis: recordForm.diagnosis,
      treatment: recordForm.treatment,
      medications,
      recordDate: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    try {
      await api.post('/medical', newRecord);
      alert('Report Authorized! Transmitted to patient profile instantly.');
    } catch (err) { 
      // Persist to Local Vault for Cross-Role Reflection
      const localRecords = JSON.parse(localStorage.getItem('local_medical_records') || '[]');
      localStorage.setItem('local_medical_records', JSON.stringify([...localRecords, newRecord]));
      alert('Network Latency Detected. Report cached in local vault for patient sync.');
    } finally {
      setShowModal(false);
      setRecordForm({ recordType: 'Prescription', diagnosis: '', treatment: '', meds: '' });
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[80vh] text-teal-600">
      <HeartPulse className="animate-spin mb-4" size={48} />
      <p className="font-black italic uppercase tracking-widest animate-pulse">Scanning Clinical Registry...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {newApptAlert && (
        <div className="fixed top-24 right-8 z-[100] bg-teal-600 text-white p-8 rounded-[3rem] shadow-2xl animate-in slide-in-from-right duration-500 border-4 border-white flex items-center gap-5">
          <Bell size={36} className="animate-bounce" />
          <div>
            <p className="font-black italic uppercase tracking-widest text-[10px] opacity-80 mb-1">Clinic Sync</p>
            <p className="font-black text-xl tracking-tighter">{newApptAlert}</p>
          </div>
        </div>
      )}

      <header className="mb-12 flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h1 className="text-4xl font-black text-slate-900 italic tracking-tighter underline decoration-teal-500/20 underline-offset-[12px]">Clinical Console</h1>
            <RefreshCw size={20} className={`text-teal-500 cursor-pointer hover:rotate-180 transition-transform ${refreshing ? 'animate-spin' : ''}`} onClick={() => fetchAppointments(true)} />
          </div>
          <p className="text-slate-500 font-medium">Dr. {user?.username} <span className="mx-2 text-slate-200">|</span> <span className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${isConnected ? 'text-emerald-500' : 'text-slate-400'}`}><Circle size={8} fill="currentColor" /> {isConnected ? 'Link Active' : 'Vault Protocol'}</span></p>
        </div>
        <div className="bg-white px-10 py-7 rounded-[3rem] shadow-sm border border-slate-100 flex gap-12 items-center">
          <div className="text-center">
            <p className="text-3xl font-black text-teal-600">{appointments.length}</p>
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Master Queue</p>
          </div>
        </div>
      </header>

      <div className="bg-white rounded-[4rem] shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-100">
                <th className="px-12 py-7 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Patient</th>
                <th className="px-12 py-7 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Timing</th>
                <th className="px-12 py-7 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em]">Status</th>
                <th className="px-12 py-7 text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] text-right">Consult</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {appointments.length === 0 ? (
                <tr><td colSpan={4} className="px-12 py-20 text-center text-slate-400 font-medium italic">No synchronized appointments in master queue.</td></tr>
              ) : (
                appointments.map(appt => (
                  <tr key={appt._id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-12 py-9">
                      <p className="font-black text-slate-900 text-lg tracking-tight mb-1">{appt.patientName}</p>
                      <p className="text-xs text-slate-400 font-medium">{appt.patientEmail}</p>
                    </td>
                    <td className="px-12 py-9">
                      <p className="text-slate-800 font-black text-sm mb-1">{appt.timeSlot}</p>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{new Date(appt.appointmentDate).toLocaleDateString()}</p>
                    </td>
                    <td className="px-12 py-9">
                      <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                        appt.status === AppointmentStatus.SCHEDULED ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-teal-50 text-teal-600 border-teal-100'
                      }`}>
                        {appt.status}
                      </span>
                    </td>
                    <td className="px-12 py-9 text-right">
                      <div className="flex gap-3 justify-end">
                        <button 
                          onClick={() => setActiveChat({email: appt.patientEmail, name: appt.patientName})}
                          className="p-4 rounded-3xl bg-slate-900 text-white hover:bg-teal-600 transition shadow-lg shadow-slate-200 active:scale-90"
                          title="Direct Messaging"
                        >
                          <MessageCircle size={22} />
                        </button>
                        {appt.status === AppointmentStatus.SCHEDULED && (
                          <>
                            <button onClick={() => { setTargetPatient({name: appt.patientName, email: appt.patientEmail}); setShowModal(true); }} className="p-4 rounded-3xl bg-teal-50 text-teal-600 hover:bg-teal-600 hover:text-white transition shadow-sm border border-teal-100/50 active:scale-90"><FilePlus size={22} /></button>
                            <button onClick={() => updateStatus(appt._id, AppointmentStatus.COMPLETED)} className="p-4 rounded-3xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition shadow-sm border border-emerald-100/50 active:scale-90"><CheckCircle size={22} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/70 backdrop-blur-xl">
          <div className="bg-white w-[320px] sm:w-[350px] rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
            <div className="absolute top-0 left-0 w-full h-2 bg-teal-500"></div>
            <div className="flex justify-between items-start mb-6">
              <div>
                <h3 className="text-xl font-black italic tracking-tighter text-slate-900 mb-1">Authorize Report</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">To: <span className="text-teal-600">{targetPatient?.name}</span></p>
              </div>
              <button onClick={() => setShowModal(false)} className="bg-slate-50 p-2 rounded-xl hover:bg-slate-100 transition text-slate-400 hover:text-slate-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={createRecord} className="space-y-4">
              <select className="w-full p-4 bg-slate-50 rounded-2xl font-bold border-none text-xs appearance-none cursor-pointer outline-none" value={recordForm.recordType} onChange={e => setRecordForm({...recordForm, recordType: e.target.value})}>
                <option>Prescription</option>
                <option>Diagnostic Review</option>
              </select>
              <textarea required className="w-full p-4 bg-slate-50 rounded-2xl font-medium border-none resize-none text-xs min-h-[80px] outline-none focus:bg-slate-100 transition-colors" placeholder="Diagnosis..." value={recordForm.diagnosis} onChange={e => setRecordForm({...recordForm, diagnosis: e.target.value})} />
              <textarea required className="w-full p-4 bg-slate-50 rounded-2xl font-medium border-none resize-none text-xs min-h-[80px] outline-none focus:bg-slate-100 transition-colors" placeholder="Treatment Plan..." value={recordForm.treatment} onChange={e => setRecordForm({...recordForm, treatment: e.target.value})} />
              <input className="w-full p-4 bg-slate-50 rounded-2xl font-bold border-none text-xs outline-none focus:bg-slate-100 transition-colors" placeholder="Meds (split by comma)..." value={recordForm.meds} onChange={e => setRecordForm({...recordForm, meds: e.target.value})} />
              <button type="submit" className="w-full bg-teal-600 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-teal-700 transition active:scale-95 text-xs uppercase tracking-widest">Transmit Record</button>
            </form>
          </div>
        </div>
      )}

      {activeChat && (
        <ChatHub 
          socket={socket} 
          receiverEmail={activeChat.email} 
          receiverName={activeChat.name}
          isOnline={isConnected} 
          onClose={() => setActiveChat(null)}
        />
      )}
    </div>
  );
};

export default DoctorDashboard;
