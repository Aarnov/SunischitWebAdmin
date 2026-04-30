import React, { useState } from 'react';
import { auth, db } from '../firebase'; // Using your main config
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore'; // For the Admin check
import deerwalkLogo from '../assets/deerwalk_logo.png';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // 1. Primary Authentication
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. The Gatekeeper Check (Option A)
      const adminRef = doc(db, "admins", user.uid);
      const adminSnap = await getDoc(adminRef);

      if (!adminSnap.exists()) {
        // Not an admin! Log them out immediately.
        await auth.signOut();
        setError("Unauthorized: This portal is for authorized Administrators only.");
      }
      // If adminSnap exists, App.jsx will see the auth change and redirect to /dashboard
      
    } catch (err) {
      setError("Invalid email or password. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 font-inter">
      <div className="absolute top-0 left-0 w-full h-1/2 bg-deer-blue z-0 shadow-2xl rounded-b-[50px]"></div>

      <div className="max-w-md w-full bg-white p-10 rounded-3xl shadow-2xl z-10 border border-white/20">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="p-2 bg-white rounded-full shadow-md border border-slate-100">
              <img src={deerwalkLogo} alt="Deerwalk" className="h-20 w-20 object-contain" />
            </div>
          </div>
          <h2 className="text-3xl font-black text-deer-dark">Sunischit <span className="text-deer-blue">Admin</span></h2>
          <p className="mt-2 text-xs text-slate-500 font-bold uppercase tracking-widest">Fleet Management Portal</p>
        </div>

        <form className="space-y-5" onSubmit={handleLogin}>
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-xs border border-red-100 font-semibold italic">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <input
              type="email"
              required
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-deer-blue outline-none transition-all"
              placeholder="admin@deerwalk.edu.np"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              required
              className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-deer-blue outline-none transition-all"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full py-4 rounded-xl text-sm font-bold text-white shadow-lg transition-all ${
              isLoading ? 'bg-slate-400' : 'bg-deer-green hover:bg-deer-blue'
            }`}
          >
            {isLoading ? 'Verifying Admin Status...' : 'Access Management Console'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;