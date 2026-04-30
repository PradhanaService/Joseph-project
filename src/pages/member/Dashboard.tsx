import { Flame, Trophy, Dumbbell, CreditCard, ChevronRight, TrendingUp, Users, Zap, Shield, Target } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWorkoutStore } from "../../store/workoutStore";
import { useAuthStore } from "../../store/authStore";
import { collection, query, orderBy, limit, onSnapshot, doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useEffect, useState } from "react";

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  return `${m} min`;
}

export default function MemberDashboard() {
  const { user } = useAuthStore();
  const { startWorkout } = useWorkoutStore();
  const navigate = useNavigate();
  const [recentWorkouts, setRecentWorkouts] = useState<any[]>([]);
  const [totalWorkouts, setTotalWorkouts] = useState(0);
  const [connections, setConnections] = useState<any[]>([]);
  const [isConnectionsOpen, setIsConnectionsOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    const qAll = query(collection(db, "users", user.uid, "workouts"));
    const unsubAll = onSnapshot(qAll, (snap) => setTotalWorkouts(snap.size));

    const qRecent = query(collection(db, "users", user.uid, "workouts"), orderBy("timestamp", "desc"), limit(3));
    const unsubRecent = onSnapshot(qRecent, (snapshot) => {
      setRecentWorkouts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubAll();
      unsubRecent();
    };
  }, [user]);

  useEffect(() => {
    if (!user?.uid) return;

    let active = true;
    let cleanup: (() => void) | undefined;

    const loadConnections = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        const connectionIds = userDoc.exists() ? (userDoc.data().connections || []) : [];

        if (!connectionIds.length) {
          if (active) setConnections([]);
          return;
        }

        cleanup = onSnapshot(collection(db, "users"), (snapshot) => {
          if (!active) return;
          const linkedUsers = snapshot.docs
            .map((userSnapshot) => ({ id: userSnapshot.id, ...userSnapshot.data() }))
            .filter((profile) => connectionIds.includes(profile.id));
          setConnections(linkedUsers);
        });
      } catch (error) {
        console.error("Failed to load connections:", error);
      }
    };

    loadConnections();

    return () => {
      active = false;
      cleanup?.();
    };
  }, [user?.uid, user?.connectionsCount]);

  const firstName = user?.displayName?.split(" ")[0] ?? "Athlete";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-body">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100/30 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 px-5">
        <header className="pt-12 pb-6 flex items-center justify-between">
          <div>
            <p className="text-blue-600 font-bold text-[10px] uppercase tracking-[0.2em] mb-1">{greeting}</p>
            <h1 className="font-heading text-4xl text-gray-900 tracking-tight flex items-center gap-2">
              {firstName.toUpperCase()}
              <Shield className="w-6 h-6 text-blue-500/30" />
            </h1>
          </div>
          <div 
            onClick={() => navigate("/member/profile")}
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-heading text-2xl shadow-xl shadow-blue-500/20 cursor-pointer hover:scale-105 transition-transform"
          >
            {firstName[0]}
          </div>
        </header>

        <div className="mb-8 bg-white/80 backdrop-blur-2xl rounded-3xl p-6 border border-white/50 shadow-[0_8px_32px_0_rgba(31,38,135,0.07)]">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Flame className="w-8 h-8 fill-current opacity-80" />
            </div>
            <div className="flex-1">
              <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold mb-1">Consistency Streak</p>
              <div className="flex items-end gap-2">
                <span className="text-gray-900 font-heading text-4xl leading-none">{user?.streak || 0}</span>
                <span className="text-gray-400 text-sm mb-1 font-medium italic">days active</span>
              </div>
            </div>
            <div className="flex gap-1">
              {[0, 1, 2, 3].map((_, i) => (
                <div key={i} className={`w-1.5 h-8 rounded-full ${i < (user?.streak || 0) % 5 ? "bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.5)]" : "bg-gray-100"}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => { startWorkout(); navigate("/member/workout"); }}
            className="col-span-2 group relative overflow-hidden h-24 bg-blue-600 rounded-3xl flex items-center px-6 gap-4 shadow-xl shadow-blue-600/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform">
              <Dumbbell className="w-24 h-24 text-white" />
            </div>
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white fill-current" />
            </div>
            <div className="text-left">
              <p className="text-white font-heading text-xl tracking-tight leading-none mb-1">START SESSION</p>
              <p className="text-blue-100 text-xs font-medium">Log your progress today</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate("/member/history")}
            className="bg-white/60 backdrop-blur-xl rounded-3xl p-5 border border-white/50 flex flex-col justify-between h-32 text-left hover:border-blue-200 hover:bg-white/80 transition-all"
          >
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-heading font-bold text-gray-900 leading-none mb-1">{totalWorkouts}</p>
              <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Total Workouts</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setIsConnectionsOpen(true)}
            className="bg-white/60 backdrop-blur-xl rounded-3xl p-5 border border-white/50 flex flex-col justify-between h-32 text-left hover:border-blue-200 hover:bg-white/80 transition-all"
          >
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-heading font-bold text-gray-900 leading-none mb-1">{user?.connectionsCount || 0}</p>
              <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Connections</p>
            </div>
          </button>
        </div>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg text-gray-900 tracking-tight flex items-center gap-2">
              Recent Activity
              <TrendingUp className="w-4 h-4 text-blue-500/50" />
            </h2>
            <button className="text-blue-600 text-xs font-bold flex items-center gap-1 hover:bg-blue-50 px-3 py-1.5 rounded-full transition-colors" onClick={() => navigate("/member/history")}>
              See History <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-4">
            {recentWorkouts.length === 0 ? (
              <div className="bg-white/40 backdrop-blur-md border-2 border-dashed border-gray-100 rounded-3xl py-12 text-center">
                <Dumbbell className="w-10 h-10 text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">Your fitness journey starts here</p>
              </div>
            ) : (
              recentWorkouts.map((w) => {
                const date = new Date(w.startTime).toLocaleDateString();
                let totalVolume = 0;
                let setsCount = 0;
                w.exercises?.forEach((ex: any) => {
                  ex.sets?.forEach((s: any) => {
                    if (s.completed) {
                      setsCount++;
                      totalVolume += (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0);
                    }
                  });
                });
                return (
                  <div key={w.id} className="bg-white/60 backdrop-blur-xl rounded-3xl p-5 border border-white/50 flex items-center gap-4 hover:shadow-lg transition-all group">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Dumbbell className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-gray-900 text-sm font-bold truncate leading-none mb-1 uppercase tracking-tight">{w.title}</p>
                      <p className="text-gray-400 text-[10px] font-medium">{date} · {formatDuration(w.durationSeconds)}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-gray-900 text-sm font-bold leading-none mb-1">{setsCount} <span className="text-[10px] text-gray-400 uppercase">Sets</span></p>
                      <p className="text-blue-600 text-[10px] font-bold uppercase tracking-wider">{totalVolume.toFixed(0)} kg</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {user?.membershipDaysLeft && (
          <div className="bg-gradient-to-br from-amber-400 to-orange-600 rounded-3xl p-6 shadow-xl shadow-orange-500/20 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <CreditCard className="w-20 h-20 text-white" />
            </div>
            <div className="flex items-start justify-between relative z-10">
              <div className="space-y-4">
                <div>
                  <p className="text-white/70 text-[10px] uppercase font-bold tracking-[0.2em] mb-1">Membership Status</p>
                  <p className="text-white text-xl font-heading tracking-tight">{user.membershipDaysLeft} Days Remaining</p>
                </div>
                <button className="bg-white text-orange-600 px-6 py-2 rounded-2xl font-bold text-xs shadow-lg hover:bg-orange-50 transition-colors">
                  Renew Now
                </button>
              </div>
              <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                <Trophy className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        )}

        {isConnectionsOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-5">
            <div
              className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
              onClick={() => setIsConnectionsOpen(false)}
            />
            <div className="relative w-full max-w-2xl bg-white rounded-[3rem] p-8 shadow-2xl max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-blue-600 font-bold text-[10px] uppercase tracking-widest mb-1">Your Network</p>
                  <h2 className="font-heading text-3xl text-gray-900 tracking-tight">CONNECTIONS</h2>
                </div>
                <button onClick={() => setIsConnectionsOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <ChevronRight className="w-6 h-6 text-gray-400 rotate-180" />
                </button>
              </div>

              {connections.length === 0 ? (
                <div className="text-center py-16 px-6 border-2 border-dashed border-gray-100 rounded-[2rem]">
                  <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mx-auto mb-4">
                    <Users className="w-8 h-8" />
                  </div>
                  <h3 className="font-heading text-2xl text-gray-900 mb-2 tracking-tight">NO CONNECTIONS YET</h3>
                  <p className="text-gray-400 text-sm">Start connecting with athletes from the community page to build your network.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {connections.map((profile) => (
                    <button
                      key={profile.id}
                      type="button"
                      onClick={() => {
                        setIsConnectionsOpen(false);
                        navigate(`/member/athlete/${profile.id}`);
                      }}
                      className="text-left bg-white/70 border border-gray-100 rounded-[2rem] p-5 flex items-center gap-4 hover:border-blue-200 hover:bg-blue-50/40 transition-all"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-heading text-xl shadow-lg shadow-blue-500/20 shrink-0">
                        {profile.photoURL ? <img src={profile.photoURL} className="w-full h-full object-cover rounded-2xl" /> : (profile.displayName?.[0] || profile.email?.[0] || "?")}
                      </div>
                      <div className="min-w-0">
                        <p className="text-gray-900 font-heading text-lg tracking-tight truncate">
                          {profile.displayName || profile.email?.split("@")[0] || "Athlete"}
                        </p>
                        <p className="text-blue-600/70 text-[10px] font-bold uppercase tracking-widest">
                          {profile.headline || "Connected athlete"}
                        </p>
                        <p className="text-gray-400 text-xs mt-1 truncate">
                          {profile.currentGym || "Independent Athlete"}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
