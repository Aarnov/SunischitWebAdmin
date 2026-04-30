import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { auth } from '../firebase';
import { LayoutDashboard, UserPlus, Truck, LogOut } from 'lucide-react';
import logo from '../assets/deerwalk_logo.png';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Add Driver', path: '/regDriver', icon: <Truck size={20} /> },
    { name: 'Add Student', path: '/regUser', icon: <UserPlus size={20} /> },
    { name: 'Fleet Map', path: '/fleet', icon: <LayoutDashboard size={20} /> },
    { name: 'Attendance Report', path: '/AttendanceReport', icon: <LayoutDashboard size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-72 bg-deer-blue text-white flex flex-col shadow-2xl z-20">
        <div className="p-8 flex flex-col items-center">
          <div className="bg-white p-2 rounded-full shadow-inner mb-4">
            <img src={logo} alt="Deerwalk" className="h-20 w-20 object-contain" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">Sunischit Admin</h1>
          <p className="text-[10px] uppercase tracking-widest opacity-70 mt-1">Fleet Management</p>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-200 group ${
                location.pathname === item.path 
                ? 'bg-deer-green shadow-lg scale-105 font-semibold' 
                : 'hover:bg-white/10 opacity-80 hover:opacity-100'
              }`}
            >
              <span className={location.pathname === item.path ? 'text-white' : 'text-blue-100 group-hover:text-white'}>
                {item.icon}
              </span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 text-red-100 bg-red-500/20 hover:bg-red-500/40 rounded-xl transition-all font-medium border border-red-400/30"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full relative">
        <header className="bg-white h-20 border-b border-slate-200 flex items-center px-10 justify-between sticky top-0 z-10 shadow-sm">
          <div className="flex flex-col">
             <h2 className="text-xl font-bold text-deer-dark">
                {menuItems.find(i => i.path === location.pathname)?.name || 'Management Portal'}
             </h2>
             <span className="text-xs text-slate-400">Deerwalk School Admin Console</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-right mr-2">
                <p className="text-sm font-bold text-slate-700">Aarnov</p>
                <p className="text-[10px] text-deer-green font-bold uppercase">Super Admin</p>
            </div>
            <div className="w-10 h-10 bg-deer-blue rounded-xl flex items-center justify-center text-white shadow-md ring-2 ring-white font-bold">
              A
            </div>
          </div>
        </header>

        <main className="p-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;