import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Users, Truck, MapPin, Activity } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({ users: 0, drivers: 0, routes: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const userSnap = await getDocs(collection(db, "users"));
        const driverSnap = await getDocs(collection(db, "drivers"));
        
        // Logic to get unique routes from drivers
        const routeList = driverSnap.docs
          .map(doc => doc.data().route)
          .filter(route => route && route.trim() !== ""); // Filter out empty/null routes
        
        const uniqueRoutes = new Set(routeList);

        setStats({
          users: userSnap.size,
          drivers: driverSnap.size,
          routes: uniqueRoutes.size
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const cards = [
    { title: 'Total Students', count: stats.users, icon: <Users size={24} />, color: 'bg-deer-blue' },
    { title: 'Active Drivers', count: stats.drivers, icon: <Truck size={24} />, color: 'bg-deer-green' },
    { title: 'Active Routes', count: stats.routes, icon: <MapPin size={24} />, color: 'bg-deer-dark' },
    { title: 'System Status', count: 'Live', icon: <Activity size={24} />, color: 'bg-emerald-500' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <div key={index} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-5 transition-all hover:shadow-md">
            <div className={`${card.color} p-4 rounded-2xl text-white shadow-lg`}>
              {card.icon}
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{card.title}</p>
              <h3 className="text-2xl font-black text-slate-800">
                {loading ? '...' : card.count}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
            <Truck size={120} className="text-deer-blue" />
        </div>
        <div className="relative z-10">
            <h3 className="text-xl font-black text-deer-dark mb-2">Fleet Intelligence</h3>
            <p className="text-slate-500 text-sm max-w-2xl leading-relaxed">
              The Sunischit Admin Portal is currently monitoring <b>{stats.drivers} vehicles</b> across 
              <b> {stats.routes} unique school routes</b>. All data is synchronized with the 
              Deerwalk School production database.
            </p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;