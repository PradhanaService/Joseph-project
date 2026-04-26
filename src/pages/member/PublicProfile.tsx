import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { doc, getDoc, collection, query, getDocs, updateDoc } from "firebase/firestore";
import { db } from "../../firebase/config";
import { 
  ArrowLeft, UserPlus, MapPin, Briefcase, 
  Award, Star, Dumbbell, Check, Shield, 
  Zap, TrendingUp, Calendar, Trophy, History
} from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { toast } from "react-hot-toast";

export default function PublicProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, setUser } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    async function fetchProfile() {
      if (!id) return;
      try {
        // Mock profiles for IDs "1" and "2" as requested in original logic
        if (id === "1") {
          setProfile({
            displayName: "Sarah Chen", 
            headline: "Crossfit Athlete", 
            about: "Pushing limits every day. Specializing in high-intensity functional training and mobility.", 
            connectionsCount: 142,
            certifications: [{ name: "CrossFit L1", issuer: "CrossFit", date: "2023" }],
            achievements: [{ title: "Hyrox Pro Finisher", desc: "Completed under 1h", date: "2024" }]
          });
          setLoading(false);
          return;
        } else if (id === "2") {
          setProfile({
            displayName: "Mike Johnson", 
            headline: "Powerlifter", 
            about: "Chasing the 500lb squat. Focused on compound movements and progressive overload.", 
            connectionsCount: 89,
            certifications: [], achievements: []
          });
          setLoading(false);
          return;
        }

        const userDoc = await getDoc(doc(db, "users", id));
        if (userDoc.exists()) {
          setProfile(userDoc.data());
          const q = query(collection(db, "users", id, "workouts"));
          const wSnap = await getDocs(q);
          setWorkouts(wSnap.docs.map(d => d.data()));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchProfile();
  }, [id]);

  const handleConnect = async () => {
    if (!user) {
      toast.error("Sign in to connect");
      return;
    }
    if (connected) return;

    setConnected(true);
    const newCount = (user.connectionsCount || 0) + 1;
    setUser({ ...user, connectionsCount: newCount });

    try {
      await updateDoc(doc(db, "users", user.uid), {
        connectionsCount: newCount
      });
      toast.success(`Connected with ${profile.displayName}`);
    } catch (e) {
      console.error(e);
      setConnected(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-gray-500 font-medium">Synchronizing Profile...</p>
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center text-gray-300 mb-4">
        <Shield className="w-10 h-10" />
      </div>
      <h2 className="text-2xl font-heading text-gray-900 mb-2">Athlete Not Found</h2>
      <button onClick={() => navigate(-1)} className="text-blue-600 font-bold">Return to Community</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-body">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] -right-[10%] w-[30%] h-[30%] bg-indigo-100/40 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Navigation Bar */}
        <div className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl border-b border-white/50 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-2xl transition-colors">
              <ArrowLeft className="w-6 h-6 text-gray-900" />
            </button>
            <h1 className="font-heading text-xl text-gray-900 tracking-tight">Athlete Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-wider rounded-full border border-green-100">
              Verified
            </div>
          </div>
        </div>

        {/* Cover Photo */}
        <div className="relative h-48 overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1470&auto=format&fit=crop" 
            className="w-full h-full object-cover"
            alt="Cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        </div>

        {/* Profile Card */}
        <div className="max-w-4xl mx-auto px-4 -mt-20">
          <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] border border-white/50 p-6">
            <div className="flex flex-col md:flex-row md:items-end gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 rounded-3xl border-4 border-white bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden shadow-xl">
                  {profile.photoURL ? (
                    <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-heading text-5xl">{(profile.displayName?.[0] ?? "U").toUpperCase()}</span>
                  )}
                </div>
              </div>

              {/* Info & Action */}
              <div className="flex-1 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="font-heading text-3xl text-gray-900 tracking-tight uppercase">
                      {profile.displayName}
                    </h1>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-blue-600 font-medium flex items-center gap-2 text-sm">
                        <Zap className="w-4 h-4 fill-current" />
                        {profile.headline || "Athlete"}
                      </p>
                      <span className="text-gray-300">|</span>
                      <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-red-400" />
                        {profile.currentGym || "Independent"}
                      </p>
                    </div>
                  </div>
                  {user?.uid !== id && (
                    <button 
                      onClick={handleConnect}
                      disabled={connected}
                      className={`px-8 py-3 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
                        connected 
                          ? "bg-gray-100 text-gray-500 border border-gray-200" 
                          : "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-600/20"
                      }`}
                    >
                      {connected ? <><Check className="w-4 h-4" /> Connected</> : <><UserPlus className="w-4 h-4" /> Connect</>}
                    </button>
                  )}
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-6 pt-4 border-t border-gray-100">
                  <div>
                    <p className="text-xl font-heading font-bold text-gray-900">{profile.connectionsCount || 0}</p>
                    <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Connections</p>
                  </div>
                  <div>
                    <p className="text-xl font-heading font-bold text-gray-900">{workouts.length || 0}</p>
                    <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Sessions</p>
                  </div>
                  <div>
                    <p className="text-xl font-heading font-bold text-gray-900">Silver</p>
                    <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Rank</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            <div className="md:col-span-2 space-y-6">
              {/* About Section */}
              <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                <h2 className="font-heading text-lg text-gray-900 mb-3 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-blue-500" />
                  Athlete Bio
                </h2>
                <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">
                  {profile.about || "This athlete prefers to keep their bio short and focus on their performance."}
                </p>
              </section>

              {/* Workout History Section */}
              <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading text-lg text-gray-900 flex items-center gap-2">
                    <History className="w-4 h-4 text-blue-500" />
                    Performance History
                  </h2>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full">Synchronized</span>
                </div>
                
                {workouts.length === 0 ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center opacity-50">
                    <Dumbbell className="w-10 h-10 text-gray-300 mb-3" />
                    <p className="text-xs uppercase tracking-widest font-bold text-gray-400">No session records shared</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {workouts.map((workout, idx) => (
                      <div key={idx} className="bg-white/40 border border-white/50 rounded-2xl p-5 hover:bg-white transition-all group">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                              <Zap className="w-5 h-5 fill-current" />
                            </div>
                            <div>
                              <p className="text-gray-900 font-bold uppercase text-[11px] tracking-tight">{workout.name || "Strength Session"}</p>
                              <p className="text-gray-400 text-[9px] font-bold uppercase tracking-widest">
                                {workout.timestamp?.toDate().toLocaleDateString() || "Recent"}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-blue-600 font-heading text-lg leading-none">{workout.exercises?.length || 0}</p>
                            <p className="text-gray-400 text-[8px] font-bold uppercase tracking-widest mt-1">Exercises</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {workout.exercises?.slice(0, 3).map((ex: any, i: number) => (
                            <span key={i} className="text-[9px] font-bold text-gray-500 bg-gray-50/50 border border-gray-100 px-3 py-1 rounded-lg uppercase tracking-tight">
                              {ex.name}
                            </span>
                          ))}
                          {(workout.exercises?.length || 0) > 3 && (
                            <span className="text-[9px] font-bold text-blue-400 px-2 py-1">+{(workout.exercises?.length || 0) - 3} More</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Performance Section */}
              <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm overflow-hidden relative">
                <h2 className="font-heading text-lg text-gray-900 mb-6 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  Performance Matrix
                </h2>
                <div className="space-y-4">
                  {[
                    { label: "Strength", value: id === "2" ? 95 : 75, color: "bg-blue-600" },
                    { label: "Endurance", value: id === "1" ? 92 : 68, color: "bg-indigo-500" },
                    { label: "Consistency", value: 88, color: "bg-green-500" }
                  ].map((stat, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider">
                        <span className="text-gray-500">{stat.label}</span>
                        <span className="text-gray-900">{stat.value}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${stat.color} transition-all duration-1000 ease-out`} 
                          style={{ width: `${stat.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Side Content */}
            <div className="space-y-6">
              {/* Badges */}
              {profile.certifications && profile.certifications.length > 0 && (
                <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                  <h2 className="font-heading text-lg text-gray-900 mb-6 flex items-center gap-2">
                    <Award className="w-4 h-4 text-blue-500" />
                    Badges
                  </h2>
                  <div className="space-y-4">
                    {profile.certifications.map((cert: any, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-2 rounded-2xl hover:bg-white transition-colors group">
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0 text-blue-600 group-hover:scale-110 transition-transform">
                          <Award className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{cert.name}</p>
                          <p className="text-[10px] text-gray-500 uppercase font-medium">{cert.issuer}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Milestones */}
              {profile.achievements && profile.achievements.length > 0 && (
                <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                  <h2 className="font-heading text-lg text-gray-900 mb-6 flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-blue-500" />
                    Milestones
                  </h2>
                  <div className="space-y-4">
                    {profile.achievements.map((ach: any, i: number) => (
                      <div key={i} className="flex items-start gap-3 p-2 rounded-2xl hover:bg-white transition-colors group">
                        <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0 text-indigo-600 group-hover:scale-110 transition-transform">
                          <Star className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-gray-900 truncate">{ach.title}</p>
                          <p className="text-[10px] text-gray-500 line-clamp-1">{ach.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
