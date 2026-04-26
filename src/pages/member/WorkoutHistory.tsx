import { useState, useEffect } from "react";
import { ChevronRight, Trophy, Dumbbell, Calendar as CalendarIcon, Clock, Flame, Shield, TrendingUp, Sparkles } from "lucide-react";
import { collection, query, orderBy, onSnapshot } from "firebase/firestore";
import { db } from "../../firebase/config";
import { useAuthStore } from "../../store/authStore";

interface HistoryWorkout {
  id: string;
  title: string;
  startTime: string;
  durationSeconds: number;
  exercises: {
    name: string;
    sets: { reps: string; weight: string; completed: boolean; isPR: boolean }[];
  }[];
}

function formatDuration(seconds: number) {
  const m = Math.floor(seconds / 60);
  if (m === 0) return "< 1 min";
  const h = Math.floor(m / 60);
  if (h > 0) return `${h}h ${m % 60}m`;
  return `${m} min`;
}

export default function WorkoutHistory() {
  const { user } = useAuthStore();
  const [history, setHistory] = useState<HistoryWorkout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users", user.uid, "workouts"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HistoryWorkout));
      setHistory(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400 font-medium">Loading History...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-32 font-body">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-5%] right-[-10%] w-[45%] h-[45%] bg-indigo-100/30 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 px-5 pt-12">
        <header className="mb-8">
          <p className="text-blue-600 font-bold text-[10px] uppercase tracking-[0.25em] mb-1">Performance Log</p>
          <h1 className="font-heading text-4xl text-gray-900 tracking-tight flex items-center gap-3">
            HISTORY
            <TrendingUp className="w-6 h-6 text-blue-500/30" />
          </h1>
          <p className="text-gray-400 text-xs mt-1 font-medium italic">{history.length} sessions synchronized</p>
        </header>

        {history.length === 0 ? (
          <div className="bg-white/40 backdrop-blur-md rounded-[2.5rem] p-12 text-center border-2 border-dashed border-gray-100">
            <CalendarIcon className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <h3 className="text-gray-900 font-heading text-xl mb-1 tracking-tight">NO SESSIONS YET</h3>
            <p className="text-gray-400 text-sm">Start your first training session to see it here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {history.map((workout) => {
              const date = new Date(workout.startTime);
              const formattedDate = date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
              
              let totalVolume = 0;
              workout.exercises.forEach(ex => {
                ex.sets.forEach(s => {
                  if (s.completed) {
                    totalVolume += (parseFloat(s.weight) || 0) * (parseInt(s.reps) || 0);
                  }
                });
              });

              return (
                <div key={workout.id} className="group bg-white/60 backdrop-blur-xl border border-white/50 rounded-[2.5rem] overflow-hidden shadow-[0_8px_32px_0_rgba(31,38,135,0.05)] hover:scale-[1.02] hover:shadow-lg transition-all relative">
                  <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity">
                    <Shield className="w-20 h-20 text-blue-600" />
                  </div>
                  
                  {/* Workout Header */}
                  <div className="p-6 pb-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="text-blue-600 font-bold text-[9px] uppercase tracking-[0.2em] mb-1">{formattedDate}</p>
                        <h3 className="font-heading text-2xl text-gray-900 tracking-tight uppercase leading-none">{workout.title}</h3>
                      </div>
                      <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
                        <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                    
                    <div className="flex gap-4">
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-white/80 rounded-full border border-gray-100 text-[10px] font-bold text-gray-500 shadow-sm">
                        <Clock className="w-3 h-3 text-blue-500" /> {formatDuration(workout.durationSeconds)}
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-white/80 rounded-full border border-gray-100 text-[10px] font-bold text-gray-500 shadow-sm">
                        <Dumbbell className="w-3 h-3 text-indigo-500" /> {totalVolume.toFixed(0)} KG
                      </div>
                    </div>
                  </div>

                  {/* Exercise Summary */}
                  <div className="px-6 pb-6 pt-2 space-y-3">
                    {workout.exercises.slice(0, 3).map((ex, i) => {
                      const completedSets = ex.sets.filter(s => s.completed);
                      if (completedSets.length === 0) return null;
                      const bestSet = completedSets.reduce((best, s) => (parseFloat(s.weight) > parseFloat(best.weight) ? s : best), completedSets[0]);

                      return (
                        <div key={i} className="flex items-center justify-between group/ex">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600 group-hover/ex:scale-150 transition-transform shadow-[0_0_8px_rgba(37,99,235,0.5)]" />
                            <span className="text-gray-900 text-sm font-medium truncate uppercase tracking-tight">{completedSets.length} × {ex.name}</span>
                            {bestSet.isPR && (
                              <span className="flex items-center gap-1 text-[9px] bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full border border-amber-100 font-bold">
                                <Trophy className="w-2.5 h-2.5 fill-current" /> PR
                              </span>
                            )}
                          </div>
                          <div className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                            Best: <span className="text-gray-700">{bestSet.weight}kg</span>
                          </div>
                        </div>
                      );
                    })}
                    {workout.exercises.length > 3 && (
                      <p className="text-blue-600/60 text-[10px] font-bold uppercase tracking-widest pl-4">
                        + {workout.exercises.length - 3} more exercises
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
