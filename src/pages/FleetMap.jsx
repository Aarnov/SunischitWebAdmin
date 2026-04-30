import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { db } from '../firebase'; 
import { collection, getDocs } from 'firebase/firestore';
import { getDatabase, ref, onValue } from 'firebase/database';
import { Activity, Radio, Phone } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// --- COLOR LOGIC ---
const getRouteColor = (id) => {
    const colors = ['#003366', '#2D6A4F', '#ef9460', '#7C3AED', '#DB2777', '#0891B2', '#EA580C'];
    const index = Math.abs(id.split('').reduce((a, b) => a + b.charCodeAt(0), 0)) % colors.length;
    return colors[index];
};

// --- SINGLE UNIT ICON GENERATOR ---
const createUnifiedBusIcon = (id) => {
    const color = getRouteColor(id);
    return L.divIcon({
        html: `
            <div style="position: relative; width: 50px; height: 60px; display: flex; flex-direction: column; align-items: center;">
                <div style="
                    background-color: ${color}; 
                    color: white; 
                    font-family: 'Inter', sans-serif;
                    font-weight: 900; 
                    font-size: 10px; 
                    padding: 2px 8px; 
                    border-radius: 6px; 
                    border: 2px solid white;
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                    z-index: 2;
                    margin-bottom: -5px;
                    font-style: italic;
                ">
                    R${id}
                </div>
                
                <div style="
                    width: 42px; 
                    height: 42px; 
                    background-color: white; 
                    border: 3px solid ${color}; 
                    border-radius: 50%; 
                    display: flex; 
                    align-items: center; 
                    justify-content: center;
                    box-shadow: 0 4px 8px rgba(0,0,0,0.2);
                    z-index: 1;
                ">
                    <img src="https://cdn-icons-png.flaticon.com/512/3448/3448339.png" style="width: 28px; height: 28px;" />
                </div>
                
                <div style="
                    width: 0; 
                    height: 0; 
                    border-left: 7px solid transparent; 
                    border-right: 7px solid transparent; 
                    border-top: 10px solid ${color};
                    margin-top: -2px;
                "></div>
            </div>
        `,
        className: 'unified-bus-marker',
        iconSize: [50, 65],
        iconAnchor: [25, 65],
        popupAnchor: [0, -60],
    });
};

const AutoCenter = ({ buses }) => {
    const map = useMap();
    useEffect(() => {
        const coords = Object.values(buses).map(b => [b.latitude, b.longitude]);
        if (coords.length > 0) {
            const bounds = L.latLngBounds(coords);
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
        }
    }, [buses, map]);
    return null;
};

const FleetMap = () => {
    const [allBuses, setAllBuses] = useState({});
    const [driverDetails, setDriverDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const rtdb = getDatabase();

    useEffect(() => {
        const fetchDriverInfo = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "drivers"));
                const info = {};
                querySnapshot.forEach((doc) => {
                    const data = doc.data();
                    if (data.route) info[data.route] = data;
                });
                setDriverDetails(info);
            } catch (err) { console.error(err); }
        };
        fetchDriverInfo();

        const busesRef = ref(rtdb, 'driver-route/');
        const unsubscribe = onValue(busesRef, (snapshot) => {
            setAllBuses(snapshot.val() || {});
            setLoading(false);
        });
        return () => unsubscribe();
    }, [rtdb]);

    const now = Date.now();
    const activeRoutes = Object.keys(allBuses).filter(id => 
        allBuses[id].lastUpdated && (now - allBuses[id].lastUpdated < 300000)
    );
    const inactiveRoutes = Object.keys(driverDetails).filter(id => !activeRoutes.includes(id));
    const activeBusData = activeRoutes.reduce((acc, id) => ({ ...acc, [id]: allBuses[id] }), {});

    if (loading) return <div className="p-10 font-black text-deer-dark italic animate-pulse text-center">Syncing Fleet Intelligence...</div>;

    return (
        <div className="flex h-[calc(100vh-100px)] gap-6 p-4 animate-in fade-in duration-500 font-inter">
            {/* SIDE PANEL */}
            <div className="w-80 bg-white rounded-[32px] shadow-sm border border-slate-100 flex flex-col overflow-hidden">
                <div className="p-6 bg-deer-dark text-white">
                    <h3 className="text-lg font-black italic">Fleet Status</h3>
                    <p className="text-[10px] opacity-70 font-bold uppercase tracking-widest mt-1">Real-time Monitor</p>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    <div>
                        <div className="flex items-center gap-2 mb-3 text-emerald-500 ml-1">
                            <Activity size={14} className="animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest">In Motion ({activeRoutes.length})</span>
                        </div>
                        <div className="space-y-2">
                            {activeRoutes.map(id => (
                                <div key={id} 
                                    className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm border-l-4" 
                                    style={{ borderLeftColor: getRouteColor(id) }}
                                >
                                    <div className="flex justify-between">
                                        <p className="text-xs font-black text-deer-dark italic">Route {id}</p>
                                        <div className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full text-[8px] font-black uppercase">Live</div>
                                    </div>
                                    <p className="text-[10px] text-slate-600 font-bold mt-1">{driverDetails[id]?.firstName} {driverDetails[id]?.lastName}</p>
                                    <div className="flex items-center gap-1.5 mt-2 opacity-60">
                                        <Phone size={10} />
                                        <p className="text-[10px] font-bold">{driverDetails[id]?.number}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-3 text-slate-300 ml-1">
                            <Radio size={14} />
                            <span className="text-[10px] font-black uppercase tracking-widest">Off-Duty ({inactiveRoutes.length})</span>
                        </div>
                        <div className="space-y-2">
                            {inactiveRoutes.map(id => (
                                <div key={id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 opacity-60">
                                    <p className="text-xs font-black text-slate-500 italic">Route {id}</p>
                                    <p className="text-[10px] text-slate-400 font-bold">{driverDetails[id]?.firstName || "Standby"}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* MAP */}
            <div className="flex-1 rounded-[40px] overflow-hidden shadow-2xl border-8 border-white relative z-0">
                <MapContainer center={[27.7172, 85.3240]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                    <AutoCenter buses={activeBusData} />

                    {activeRoutes.map((id) => (
                        <Marker 
                            key={id} 
                            position={[allBuses[id].latitude, allBuses[id].longitude]} 
                            icon={createUnifiedBusIcon(id)}
                        >
                            <Popup>
                                <div className="p-1 min-w-[150px] font-inter">
                                    <h4 className="font-black italic mb-1" style={{ color: getRouteColor(id) }}>Route {id}</h4>
                                    <p className="text-[10px] font-bold text-slate-800">Driver: {driverDetails[id]?.firstName} {driverDetails[id]?.lastName}</p>
                                    <p className="text-[10px] font-bold text-slate-800">Bus: {driverDetails[id]?.busNo}</p>
                                    <p className="text-[10px] font-bold text-slate-800">Contact: {driverDetails[id]?.number}</p>
                                    <p className="text-[9px] text-slate-400 italic mt-1 border-t pt-1">Updated: {new Date(allBuses[id].lastUpdated).toLocaleTimeString()}</p>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
        </div>
    );
};

export default FleetMap;