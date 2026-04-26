import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase/config";
import { useAuthStore } from "../../store/authStore";
import { toast } from "react-hot-toast";
import { Dumbbell, User, ShoppingBag, ChevronRight, Sparkles } from "lucide-react";
import type { Role } from "../../types";

const ROLES: { label: string; value: Role; icon: React.ReactNode; desc: string }[] = [
  { label: "MEMBER", value: "member", icon: <User className="w-6 h-6" />, desc: "Track workouts, join events & shop" },
  { label: "VENDOR", value: "vendor", icon: <ShoppingBag className="w-6 h-6" />, desc: "Sell supplements & equipment" },
];

export default function Onboarding() {
  const [selected, setSelected] = useState<Role | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser, user } = useAuthStore();

  const handleContinue = async () => {
    if (!selected || !user) return;
    setLoading(true);
    
    const userData = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || user.email?.split('@')[0],
      photoURL: user.photoURL ?? null,
      role: selected,
      gymId: null,
      updatedAt: serverTimestamp(),
    };

    try {
      // Await the save to ensure we don't redirect to a broken state
      await Promise.race([
        setDoc(doc(db, "users", user.uid), userData, { merge: true }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 5000))
      ]);
      
      // Update persistent storage
      localStorage.setItem(`gymos_user_${user.uid}`, JSON.stringify({
        ...user,
        ...userData,
        role: selected
      }));
      localStorage.setItem('gymos_last_uid', user.uid);

      // Update global state
      setUser({ ...user, ...userData, role: selected });
      
      toast.success("Identity Synchronized");
      navigate("/");
    } catch (e: any) {
      console.error("Onboarding failed:", e);
      toast.error("Network synchronization failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-6 relative overflow-hidden font-body">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-blue-100/40 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-100/30 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-lg z-10">
        <div className="flex flex-col items-center gap-4 mb-12">
          <div className="w-16 h-16 rounded-[1.5rem] bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-500/20 animate-bounce-subtle">
            <Dumbbell className="w-8 h-8 text-white" />
          </div>
          <div className="text-center">
            <h1 className="font-heading text-3xl text-gray-900 tracking-tight uppercase">GYMOS</h1>
            <p className="text-blue-600/40 font-bold text-[10px] uppercase tracking-[0.3em]">Identity Protocol</p>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-2xl border border-white/50 rounded-[3rem] p-10 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] relative">
          <div className="absolute top-8 right-8 text-blue-500/10">
            <Sparkles className="w-12 h-12" />
          </div>

          <header className="mb-10">
            <h2 className="font-heading text-4xl text-gray-900 mb-2 tracking-tight">WHO ARE YOU?</h2>
            <p className="text-gray-400 text-sm font-medium">Select your specialization to proceed</p>
          </header>

          <div className="space-y-4 mb-10">
            {ROLES.map((role) => (
              <button
                key={role.value}
                onClick={() => setSelected(role.value)}
                className={`w-full group relative flex items-center gap-5 p-6 rounded-[2rem] border-2 transition-all duration-300 text-left ${
                  selected === role.value
                    ? "border-blue-600 bg-blue-50 shadow-lg shadow-blue-600/5"
                    : "border-gray-50 bg-gray-50/50 hover:border-blue-200 hover:bg-white"
                }`}
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
                  selected === role.value ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "bg-white text-gray-400 group-hover:text-blue-500"
                }`}>
                  {role.icon}
                </div>
                <div className="flex-1">
                  <p className={`font-heading text-xl uppercase tracking-tight ${selected === role.value ? "text-blue-600" : "text-gray-900"}`}>
                    {role.label}
                  </p>
                  <p className="text-gray-400 text-xs font-medium leading-none mt-1">{role.desc}</p>
                </div>
                <div className={`transition-transform duration-300 ${selected === role.value ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0"}`}>
                  <ChevronRight className="w-5 h-5 text-blue-600" />
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={handleContinue}
            disabled={!selected || loading}
            className="w-full bg-blue-600 text-white font-heading text-xl py-5 rounded-[2rem] hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed shadow-xl shadow-blue-600/20 tracking-widest flex items-center justify-center gap-3"
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin" />
            ) : (
              "INITIALIZE ACCESS"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
