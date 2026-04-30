import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { Toaster } from 'react-hot-toast';
import { Dumbbell } from 'lucide-react';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Onboarding from './pages/auth/Onboarding';

import GymAdminDashboard from './pages/admin/Dashboard';
import CoachDashboard from './pages/coach/Dashboard';
import VendorDashboard from './pages/vendor/Dashboard';

import MemberLayout from './pages/member/MemberLayout';
import MemberDashboard from './pages/member/Dashboard';
import ActiveWorkout from './pages/member/ActiveWorkout';
import WorkoutHistory from './pages/member/WorkoutHistory';
import MemberProfile from './pages/member/Profile';
import CommunityFeed from './pages/member/Community';
import PublicProfile from './pages/member/PublicProfile';
import Shop from './pages/member/Shop';

// Helper: decide where to send the user based on their role
function RoleRedirect({ role }: { role?: string }) {
  if (!role) return <Navigate to="/auth/onboarding" replace />;
  switch (role) {
    case 'gym_admin': return <Navigate to="/gym-admin" replace />;
    case 'member':    return <Navigate to="/member" replace />;
    case 'coach':     return <Navigate to="/coach" replace />;
    case 'vendor':    return <Navigate to="/vendor" replace />;
    default:          return <Navigate to="/auth/onboarding" replace />;
  }
}

function App() {
  const { initializeAuth, loading, user } = useAuthStore();

  useEffect(() => {
    initializeAuth();
  }, []); // Run once on mount

  // Full-screen loader while Firebase Auth initializes
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center relative overflow-hidden">
        {/* Subtle Background Mesh */}
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-100/30 rounded-full blur-[100px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-100/20 rounded-full blur-[100px]" />
        
        <div className="relative z-10 flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-700">
          <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-2xl shadow-blue-500/20 animate-bounce-subtle">
            <Dumbbell className="w-10 h-10 text-white" />
          </div>
          <div className="text-center">
            <p className="text-gray-900 font-heading text-3xl tracking-tight mb-1 uppercase">GYMOS</p>
            <p className="text-blue-600/40 font-bold text-[10px] uppercase tracking-[0.3em] animate-pulse">Establishing Uplink</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#111',
            color: '#fff',
            border: '1px solid #2563EB',
            borderRadius: '12px',
            fontFamily: 'DM Sans, sans-serif',
          },
        }}
      />
      <Routes>
        {/* ── Auth routes (only when NOT logged in) ── */}
        <Route
          path="/auth/login"
          element={user ? <RoleRedirect role={user.role} /> : <Login />}
        />
        <Route
          path="/auth/register"
          element={user ? <RoleRedirect role={user.role} /> : <Register />}
        />
        <Route
          path="/auth/onboarding"
          element={
            !user ? <Navigate to="/auth/login" replace /> :
            user.role ? <RoleRedirect role={user.role} /> :
            <Onboarding />
          }
        />

        {/* ── Gym Admin ── */}
        <Route
          path="/gym-admin/*"
          element={user?.role === 'gym_admin' ? <GymAdminDashboard /> : <Navigate to="/auth/login" replace />}
        />

        {/* ── Member (nested layout) ── */}
        <Route
          path="/member"
          element={user?.role === 'member' ? <MemberLayout /> : <Navigate to="/auth/login" replace />}
        >
          <Route index element={<MemberDashboard />} />
          <Route path="workout" element={<ActiveWorkout />} />
          <Route path="history" element={<WorkoutHistory />} />
          <Route path="profile" element={<MemberProfile />} />
          <Route path="community" element={<CommunityFeed />} />
          <Route path="shop" element={<Shop />} />
          <Route path="athlete/:id" element={<PublicProfile />} />
        </Route>

        {/* ── Coach ── */}
        <Route
          path="/coach/*"
          element={user?.role === 'coach' ? <CoachDashboard /> : <Navigate to="/auth/login" replace />}
        />

        {/* ── Vendor ── */}
        <Route
          path="/vendor/*"
          element={user?.role === 'vendor' ? <VendorDashboard /> : <Navigate to="/auth/login" replace />}
        />

        {/* ── Root: smart redirect ── */}
        <Route
          path="/"
          element={!user ? <Navigate to="/auth/login" replace /> : <RoleRedirect role={user.role} />}
        />

        {/* ── Fallback ── */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
