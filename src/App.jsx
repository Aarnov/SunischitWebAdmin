import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { auth, db } from './firebase'; // Added db for admin check
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // Added for role verification
import Login from './pages/login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import RegDriver from './pages/RegDriver';
import RegUser from './pages/RegUser';
import FleetMap from './pages/FleetMap';
import AttendanceReport from './pages/AttendanceReport';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // 🛡️ ROLE VERIFICATION: Double check Firestore on reload
        try {
          const adminRef = doc(db, "admins", currentUser.uid);
          const adminSnap = await getDoc(adminRef);

          if (adminSnap.exists() && adminSnap.data().active === true) {
            setUser(currentUser);
          } else {
            // Logged in user is not an admin, boot them
            await auth.signOut();
            setUser(null);
          }
        } catch (error) {
          console.error("Auth check failed:", error);
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin h-8 w-8 border-4 border-deer-blue border-t-transparent rounded-full"></div>
        <div className="animate-pulse text-deer-blue font-bold tracking-widest text-xs uppercase">Initializing Portal...</div>
      </div>
    </div>
  );

  return (
    <Router>
      <Routes>
        {/* Authentication Gate */}
        <Route 
          path="/login" 
          element={!user ? <Login /> : <Navigate to="/dashboard" />} 
        />
        
        {/* Protected Admin Routes */}
        <Route 
          path="/dashboard" 
          element={user ? <Layout><Dashboard /></Layout> : <Navigate to="/login" />} 
        />
        <Route 
          path="/regDriver" 
          element={user ? <Layout><RegDriver /></Layout> : <Navigate to="/login" />} 
        />
        <Route 
          path="/regUser" 
          element={user ? <Layout><RegUser /></Layout> : <Navigate to="/login" />} 
        />
         <Route 
          path="/fleet" 
          element={user ? <Layout><FleetMap /></Layout> : <Navigate to="/login" />} 
        />
          <Route 
          path="/AttendanceReport" 
          element={user ? <Layout><AttendanceReport /></Layout> : <Navigate to="/login" />} 
        />


        {/* Default Redirect */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;