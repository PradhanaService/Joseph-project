import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { Home, BarChart2, Users, User, Plus, Zap } from "lucide-react";
import { useWorkoutStore } from "../../store/workoutStore";

export default function MemberLayout() {
  const { isWorkoutActive, startWorkout } = useWorkoutStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isActive = (path: string) => location.pathname.startsWith(path);

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
      {/* Page Content */}
      <div className="flex-1 pb-24">
        <Outlet />
      </div>

      {/* Bottom Nav — Premium Glassmorphism */}
      <nav className="fixed bottom-6 left-4 right-4 z-50">
        <div className="bg-white/80 backdrop-blur-2xl border border-white/50 rounded-[2.5rem] shadow-[0_8px_32px_0_rgba(31,38,135,0.1)] px-4 py-3 max-w-lg mx-auto flex items-center justify-around">
          {/* Home */}
          <NavLink to="/member" end className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-all ${isActive ? "text-blue-600" : "text-gray-400 hover:text-gray-600"}`
          }>
            <Home className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Home</span>
          </NavLink>

          {/* History */}
          <NavLink to="/member/history" className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-all ${isActive ? "text-blue-600" : "text-gray-400 hover:text-gray-600"}`
          }>
            <BarChart2 className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest">History</span>
          </NavLink>

          {/* FAB — Start Workout */}
          <button
            onClick={() => { startWorkout(); navigate("/member/workout"); }}
            className={`-mt-12 w-16 h-16 rounded-full flex items-center justify-center shadow-xl transition-all active:scale-95 ${
              isWorkoutActive
                ? "bg-blue-600 animate-pulse shadow-blue-600/40"
                : "bg-blue-600 hover:scale-110 shadow-blue-600/30"
            }`}
          >
            <Plus className="w-8 h-8 text-white" strokeWidth={3} />
          </button>

          {/* Community */}
          <NavLink to="/member/community" className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-all ${isActive ? "text-blue-600" : "text-gray-400 hover:text-gray-600"}`
          }>
            <Users className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Feed</span>
          </NavLink>

          {/* Profile */}
          <NavLink to="/member/profile" className={({ isActive }) =>
            `flex flex-col items-center gap-1 transition-all ${isActive ? "text-blue-600" : "text-gray-400 hover:text-gray-600"}`
          }>
            <User className="w-6 h-6" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Profile</span>
          </NavLink>
        </div>
      </nav>
    </div>
  );
}
