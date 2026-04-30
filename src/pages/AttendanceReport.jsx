import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { doc, getDoc, collection, getDocs, query, where } from 'firebase/firestore';
import { Calendar as CalendarIcon, CheckCircle2, XCircle, Download, ChevronLeft, ChevronRight, AlertCircle, FileText } from 'lucide-react';
import * as XLSX from 'xlsx'; // Make sure to run: npm install xlsx

const AttendanceReport = () => {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState('');
  const [attendanceData, setAttendanceData] = useState({});
  const [routeUsers, setRouteUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Date Management
  const [viewDate, setViewDate] = useState(new Date()); 
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const currentMonth = viewDate.getMonth() + 1;
  const currentYear = viewDate.getFullYear();

  useEffect(() => {
    const fetchRoutes = async () => {
      const snap = await getDocs(collection(db, "drivers"));
      const routeList = [...new Set(snap.docs.map(d => d.data().route))].filter(Boolean);
      setRoutes(routeList.sort());
    };
    fetchRoutes();
  }, []);

  useEffect(() => {
    if (!selectedRoute) return;
    const fetchMonthlyData = async () => {
      setLoading(true);
      // Matching your DB structure: docId is the Route Number
      const attSnap = await getDoc(doc(db, "Attendance", selectedRoute));
      const usersSnap = await getDocs(query(collection(db, "users"), where("route", "==", selectedRoute)));
      
      setRouteUsers(usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setAttendanceData(attSnap.exists() ? attSnap.data() : {});
      setLoading(false);
    };
    fetchMonthlyData();
  }, [selectedRoute]);

  const hasData = (date) => !!attendanceData[date];

  // ✅ EXCEL DOWNLOAD LOGIC
  const downloadExcel = (mode) => {
    if (!selectedRoute || !attendanceData) return;

    const reportData = [];
    const dateKeys = Object.keys(attendanceData).filter(key => {
        if (mode === 'monthly') return key.startsWith(`${currentYear}-${String(currentMonth).padStart(2, '0')}`);
        if (mode === 'yearly') return key.startsWith(`${currentYear}`);
        return false;
    }).sort();

    dateKeys.forEach(date => {
        routeUsers.forEach(user => {
            reportData.push({
                "Date": date,
                "Route": selectedRoute,
                "Student Name": `${user.firstName} ${user.lastName}`,
                "Status": attendanceData[date][user.id] || "Present"
            });
        });
    });

    const ws = XLSX.utils.json_to_sheet(reportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance");
    XLSX.writeFile(wb, `Sunischit_Route${selectedRoute}_${mode}_Report.xlsx`);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20 font-inter">
      {/* --- HEADER & DIRECT PICKERS --- */}
      <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 flex flex-col xl:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-5">
          <div className="bg-deer-dark p-4 rounded-2xl text-white shadow-xl">
            <CalendarIcon size={28} />
          </div>
          <div>
            <h2 className="text-2xl font-black text-deer-dark italic leading-none">Attendance Audit</h2>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-2">Historical Records</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
            {/* Direct Month Picker */}
            <select 
                value={viewDate.getMonth()} 
                onChange={(e) => setViewDate(new Date(viewDate.setMonth(parseInt(e.target.value))))}
                className="px-4 py-3 bg-slate-100 rounded-xl text-xs font-black uppercase text-deer-blue border-none outline-none"
            >
                {Array.from({length: 12}, (_, i) => (
                    <option key={i} value={i}>{new Date(0, i).toLocaleString('en', {month: 'long'})}</option>
                ))}
            </select>

            {/* Direct Year Picker */}
            <select 
                value={currentYear} 
                onChange={(e) => setViewDate(new Date(viewDate.setFullYear(parseInt(e.target.value))))}
                className="px-4 py-3 bg-slate-100 rounded-xl text-xs font-black uppercase text-deer-blue border-none outline-none"
            >
                {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>

            <select 
              value={selectedRoute}
              onChange={(e) => setSelectedRoute(e.target.value)}
              className="px-6 py-3 bg-deer-dark text-white rounded-2xl font-black text-xs outline-none appearance-none"
            >
              <option value="">Route...</option>
              {routes.map(r => <option key={r} value={r}>Route {r}</option>)}
            </select>

            {/* Download Actions */}
         {/* Download Actions with Hover Tooltips */}
<div className="flex gap-4 ml-2">
    {/* Monthly Download */}
    <div className="group relative flex flex-col items-center">
        <button 
            onClick={() => downloadExcel('monthly')} 
            className="p-4 bg-emerald-500 text-white rounded-2xl hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-200 active:scale-95"
        >
            <Download size={20}/>
        </button>
        <div className="absolute bottom-full mb-3 flex flex-col items-center invisible group-hover:visible animate-in fade-in zoom-in duration-200">
            <span className="relative z-10 p-2 text-[10px] font-black leading-none text-white whitespace-nowrap bg-deer-dark rounded-lg shadow-lg uppercase tracking-widest">
                Download Monthly Report
            </span>
            <div className="w-3 h-3 -mt-2 rotate-45 bg-deer-dark"></div>
        </div>
    </div>

    {/* Yearly Download */}
    <div className="group relative flex flex-col items-center">
        <button 
            onClick={() => downloadExcel('yearly')} 
            className="p-4 bg-deer-blue text-white rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 active:scale-95"
        >
            <FileText size={20}/>
        </button>
        <div className="absolute bottom-full mb-3 flex flex-col items-center invisible group-hover:visible animate-in fade-in zoom-in duration-200">
            <span className="relative z-10 p-2 text-[10px] font-black leading-none text-white whitespace-nowrap bg-deer-dark rounded-lg shadow-lg uppercase tracking-widest">
                Download Yearly Report
            </span>
            <div className="w-3 h-3 -mt-2 rotate-45 bg-deer-dark"></div>
        </div>
    </div>
</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* MONTHLY CALENDAR GRID */}
        <div className="lg:col-span-5 bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Submission Grid</h3>
            <div className="grid grid-cols-7 gap-2">
                {['S','M','T','W','T','F','S'].map(d => (
                    <div key={d} className="text-center text-[10px] font-black text-slate-300 py-2">{d}</div>
                ))}
                {Array.from({ length: 31 }, (_, i) => {
                    const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(i + 1).padStart(2, '0')}`;
                    const active = hasData(dateStr);
                    return (
                        <button 
                            key={i}
                            onClick={() => setSelectedDate(dateStr)}
                            className={`aspect-square rounded-xl text-xs font-black flex items-center justify-center transition-all border-2 
                                ${selectedDate === dateStr ? 'scale-110 shadow-lg border-deer-blue bg-white text-deer-blue' : ''}
                                ${active ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-slate-50 border-transparent text-slate-300'}`}
                        >
                            {i + 1}
                        </button>
                    );
                })}
            </div>
        </div>

        {/* DETAILED STUDENT TABLE */}
        <div className="lg:col-span-7 bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="px-8 py-6 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center">
                <p className="text-[10px] font-black text-deer-dark uppercase tracking-widest italic">{selectedDate}</p>
                {hasData(selectedDate) ? <span className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-[8px] font-black uppercase">Verified Log</span> : <span className="bg-rose-100 text-rose-500 px-3 py-1 rounded-lg text-[8px] font-black uppercase">No Entry</span>}
            </div>
            
            <div className="flex-1 overflow-y-auto max-h-[500px]">
                {hasData(selectedDate) ? (
                    <table className="w-full">
                        <tbody className="divide-y divide-slate-50">
                            {routeUsers.map(user => {
                                const status = attendanceData[selectedDate][user.id] || "Present";
                                return (
                                    <tr key={user.id} className="hover:bg-slate-50/50">
                                        <td className="px-8 py-4 font-black text-sm text-deer-dark">{user.firstName} {user.lastName}</td>
                                        <td className="px-8 py-4 text-right">
                                            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-[10px] font-black uppercase ${status === 'Absent' ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600'}`}>
                                                {status}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                ) : (
                    <div className="p-20 text-center opacity-20"><AlertCircle size={40} className="mx-auto"/><p className="mt-2 font-black italic">No records for this date.</p></div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceReport;