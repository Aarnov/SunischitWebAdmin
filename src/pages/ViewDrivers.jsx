import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

const ViewDrivers = () => {
  const [drivers, setDrivers] = useState([]);

  useEffect(() => {
    const getData = async () => {
      const snap = await getDocs(collection(db, "drivers"));
      setDrivers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    getData();
  }, []);

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
      <table className="w-full text-left">
        <thead className="bg-slate-50 border-b border-slate-100 text-deer-dark font-bold uppercase text-xs">
          <tr>
            <th className="px-6 py-4">Name</th>
            <th className="px-6 py-4">Bus No</th>
            <th className="px-6 py-4">Route</th>
            <th className="px-6 py-4">Contact</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {drivers.map(driver => (
            <tr key={driver.id} className="hover:bg-slate-50/50 transition-colors">
              <td className="px-6 py-4 font-medium">{driver.firstName} {driver.lastName}</td>
              <td className="px-6 py-4 text-slate-600">{driver.busNo}</td>
              <td className="px-6 py-4 text-deer-green font-bold">{driver.route}</td>
              <td className="px-6 py-4 text-slate-500">{driver.number}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ViewDrivers;