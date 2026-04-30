import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { initializeApp, deleteApp, getApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword } from 'firebase/auth';
import { UserPlus, FileUp, X, Mail, Lock, User, Phone, MapPin, Search, ChevronLeft, ChevronRight, Trash2, Power, Users, Archive } from 'lucide-react';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

const RegUser = () => {
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [activeTab, setActiveTab] = useState('active');
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; 

  const [formData, setFormData] = useState({
    email: '', password: '', firstName: '', lastName: '', number: '', route: '', isActive: true
  });

  const fetchUsers = async () => {
    const snap = await getDocs(collection(db, "users"));
    setUsers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  };

  useEffect(() => { fetchUsers(); }, []);

  const filteredUsers = users.filter(u => {
    const matchesSearch = `${u.firstName} ${u.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         u.route?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'active' ? (u.isActive !== false) : (u.isActive === false);
    return matchesSearch && matchesTab;
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const resetForm = () => {
    setFormData({ email: '', password: '', firstName: '', lastName: '', number: '', route: '', isActive: true });
    setStatus({ type: '', message: '' });
  };

  const handleRegistration = async (e) => {
    e.preventDefault();
    setLoading(true);
    let secondaryApp;
    try { secondaryApp = initializeApp(firebaseConfig, "SecondaryUser"); } 
    catch (e) { secondaryApp = getApp("SecondaryUser"); }
    const secondaryAuth = getAuth(secondaryApp);

    try {
      const userCredential = await createUserWithEmailAndPassword(secondaryAuth, formData.email, formData.password);
      await setDoc(doc(db, "users", userCredential.user.uid), {
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        number: formData.number,
        route: formData.route,
        isActive: true,
      });
      setStatus({ type: 'success', message: "Registration successful!" });
      setTimeout(() => { setShowForm(false); fetchUsers(); resetForm(); }, 1500);
      await deleteApp(secondaryApp);
    } catch (error) { setStatus({ type: 'error', message: error.message }); } 
    finally { setLoading(false); }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userRef = doc(db, "users", editUser.id);
      await updateDoc(userRef, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        number: formData.number,
        route: formData.route,
      });
      setStatus({ type: 'success', message: "Profile updated!" });
      setTimeout(() => { setEditUser(null); fetchUsers(); resetForm(); }, 1500);
    } catch (error) { setStatus({ type: 'error', message: error.message }); } 
    finally { setLoading(false); }
  };

  const toggleStatus = async () => {
    if (!editUser) return;
    setLoading(true);
    try {
      const userRef = doc(db, "users", editUser.id);
      const newStatus = !editUser.isActive;
      await updateDoc(userRef, { isActive: newStatus });
      setStatus({ type: 'success', message: newStatus ? "Reactivated" : "Deactivated" });
      setTimeout(() => { setEditUser(null); fetchUsers(); resetForm(); }, 1000);
    } catch (error) { setStatus({ type: 'error', message: error.message }); }
    finally { setLoading(false); }
  };

  const hardDelete = async () => {
    if (!editUser) return;
    if (window.confirm("Permanent Delete? This only removes the Firestore record.")) {
      setLoading(true);
      try {
        await deleteDoc(doc(db, "users", editUser.id));
        setStatus({ type: 'success', message: "Record deleted" });
        setTimeout(() => { setEditUser(null); fetchUsers(); resetForm(); }, 1000);
      } catch (error) { setStatus({ type: 'error', message: error.message }); }
      finally { setLoading(false); }
    }
  };

  const openEditModal = (user) => {
    setEditUser(user);
    setFormData({ 
        ...user, 
        password: '••••••••',
        isActive: user.isActive ?? true 
    });
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      {/* Header Container */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 bg-white p-6 rounded-[32px] shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-black text-deer-dark italic">Student Registry</h2>
          <p className="text-slate-500 text-sm font-medium">{users.length} commuters enrolled</p>
        </div>

        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3 text-slate-300" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or route..." 
              className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-deer-blue text-sm font-medium transition-all"
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <button 
            onClick={() => { resetForm(); setShowForm(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-deer-green text-white rounded-2xl font-bold text-xs hover:bg-deer-blue shadow-lg shadow-deer-green/20 transition-all active:scale-95"
          >
            <UserPlus size={16} /> New Enrollment
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center gap-2 bg-slate-100/50 p-1.5 rounded-2xl w-fit border border-slate-200/50">
        <button 
          onClick={() => { setActiveTab('active'); setCurrentPage(1); }}
          className={`flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'active' ? 'bg-white text-deer-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Users size={14} /> Active
        </button>
        <button 
          onClick={() => { setActiveTab('archived'); setCurrentPage(1); }}
          className={`flex items-center gap-2 px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'archived' ? 'bg-white text-rose-500 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
        >
          <Archive size={14} /> Archived
        </button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {currentItems.length > 0 ? currentItems.map(user => (
          <div 
            key={user.id} 
            onClick={() => openEditModal(user)}
            className={`bg-white p-5 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[160px] ${user.isActive === false ? 'border-rose-100' : ''}`}
          >
            <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full -mr-10 -mt-10 transition-colors ${user.isActive !== false ? 'bg-deer-blue/5 group-hover:bg-deer-green/10' : 'bg-rose-50/50'}`}></div>
            
            <div className="flex items-start gap-3 relative z-10">
              <div className={`w-12 h-12 rounded-2xl border border-slate-100 flex items-center justify-center font-black text-lg shadow-inner transition-all duration-300 ${user.isActive !== false ? 'bg-slate-50 text-deer-blue group-hover:bg-deer-blue group-hover:text-white' : 'bg-rose-50 text-rose-300'}`}>
                {user.firstName ? user.firstName[0] : ''}{user.lastName ? user.lastName[0] : ''}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-slate-800 truncate text-base tracking-tight leading-none mb-1">{user.firstName} {user.lastName}</h3>
                <p className="text-[10px] text-slate-400 font-bold lowercase tracking-normal truncate">{user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-50 relative z-10 mt-3">
              <div><p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Contact</p><p className="text-xs font-black text-slate-900 leading-none mt-1 tracking-tight">{user.number}</p></div>
              <div className="text-right"><p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Route</p><p className={`text-xs font-black leading-none mt-1 ${user.isActive !== false ? 'text-deer-green' : 'text-rose-400'}`}>{user.route}</p></div>
            </div>
          </div>
        )) : (
            <div className="col-span-full py-20 text-center bg-slate-50 border border-dashed border-slate-200 rounded-[40px]">
                <p className="text-slate-400 font-bold text-sm">No {activeTab} students found.</p>
            </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-4">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-2 bg-white border border-slate-200 rounded-xl disabled:opacity-30 shadow-sm"><ChevronLeft size={20} className="text-slate-600" /></button>
          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Page {currentPage} of {totalPages}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-2 bg-white border border-slate-200 rounded-xl disabled:opacity-30 shadow-sm"><ChevronRight size={20} className="text-slate-600" /></button>
        </div>
      )}

      {/* Modal - RESTORED TO ORIGINAL DESIGN */}
      {(showForm || editUser) && (
        <div className="fixed inset-0 bg-deer-dark/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
            <div className="bg-deer-blue p-8 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-black italic tracking-tight">
                    {editUser ? 'Edit Student Profile' : 'Student Onboarding'}
                </h3>
                <p className="text-blue-100 text-xs font-medium">
                    Credentials will be sent to the school cloud
                </p>
              </div>
              <button onClick={() => { setShowForm(false); setEditUser(null); resetForm(); }} className="bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"><X size={20} /></button>
            </div>

            <form onSubmit={editUser ? handleEdit : handleRegistration} className="p-10 space-y-6">
              {status.message && (
                <div className={`p-4 rounded-2xl text-sm font-bold ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  {status.message}
                </div>
              )}

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-slate-300" size={18} />
                    <input type="text" required placeholder="John" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-deer-blue text-sm font-medium"
                      value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-3.5 text-slate-300" size={18} />
                    <input type="text" required placeholder="Doe" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-deer-blue text-sm font-medium"
                      value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
                  </div>
                </div>
              </div>

              {!editUser && (
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-3.5 text-slate-300" size={18} />
                      <input type="email" required placeholder="student@school.com" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-deer-blue text-sm font-medium"
                        value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-3.5 text-slate-300" size={18} />
                      <input type="password" required placeholder="••••••••" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-deer-blue text-sm font-medium"
                        value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
                    </div>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Route</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-3.5 text-slate-300" size={18} />
                    <input type="text" required placeholder="Route A" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-deer-blue text-sm font-medium"
                      value={formData.route} onChange={e => setFormData({...formData, route: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Parent Phone</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-3.5 text-slate-300" size={18} />
                    <input type="text" required placeholder="98XXXXXXXX" className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-deer-blue text-sm font-medium"
                      value={formData.number} onChange={e => setFormData({...formData, number: e.target.value})} />
                  </div>
                </div>
              </div>

              {/* Action Buttons Section */}
              <div className="flex gap-4 pt-4">
                {editUser && (
                  <button 
                    type="button"
                    onClick={toggleStatus}
                    className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${formData.isActive ? 'bg-rose-50 text-rose-600 hover:bg-rose-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                  >
                    <Power size={16} />
                    {formData.isActive ? 'Deactivate' : 'Reactivate'}
                  </button>
                )}
                
                <button type="submit" disabled={loading} className="flex-[2] bg-deer-green hover:bg-deer-blue text-white font-black py-4 rounded-2xl shadow-xl transition-all active:scale-95">
                  {loading ? 'Processing...' : (editUser ? 'Save Changes' : 'Finalize Enrollment')}
                </button>
              </div>

              {editUser && (
                <div className="text-center pt-2">
                  <button type="button" onClick={hardDelete} className="text-[10px] font-bold text-red-300 hover:text-red-500 uppercase tracking-widest transition-colors inline-flex items-center gap-1">
                    <Trash2 size={12} /> Permanent Delete
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegUser;