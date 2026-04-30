import { useState, useEffect, useMemo } from "react";
import { useAuthStore } from "../../store/authStore";
import { signOut } from "firebase/auth";
import { auth, db } from "../../firebase/config";
import { doc, updateDoc, collection, query, onSnapshot, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { 
  LogOut, Award, Star, MapPin,
  Edit3, Plus, Camera, X, Users,
  TrendingUp, Calendar, Zap, Shield
} from "lucide-react";

export default function MemberProfile() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();

  const [workoutCount, setWorkoutCount] = useState(0);
  const [performance, setPerformance] = useState({ strength: 0, endurance: 0, consistency: 0 });
  const [editingField, setEditingField] = useState<string | null>(null);
  const [connections, setConnections] = useState<any[]>([]);
  const [isConnectionsOpen, setIsConnectionsOpen] = useState(false);
  
  // Local state for editing form
  const [formData, setFormData] = useState({
    headline: user?.headline || "Elite Athlete",
    about: user?.about || "Dedicated to the pursuit of physical excellence and functional strength.",
    currentGym: user?.currentGym || "Independent Athlete",
  });

  const [certifications, setCertifications] = useState(user?.certifications || []);
  const [achievements, setAchievements] = useState(user?.achievements || []);

  const [newCert, setNewCert] = useState({ name: "", issuer: "", date: "" });
  const [newAch, setNewAch] = useState({ title: "", desc: "", date: "" });

  const GYM_LIST = [
    "Independent Athlete",
    "Titan Fitness HQ",
    "Iron Paradise",
    "Gold's Performance Center",
    "The Forge Gym",
    "Elite Athletics Lab"
  ];

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users", user.uid, "workouts"));
    const unsub = onSnapshot(q, (snap) => {
      const docs = snap.docs.map(doc => doc.data());
      setWorkoutCount(snap.size);

      // Calculation Logic
      let totalSets = 0;
      const uniqueExercises = new Set();
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      let recentWorkouts = 0;

      docs.forEach(workout => {
        const workoutDate = workout.timestamp?.toDate() || new Date(workout.startTime);
        if (workoutDate > thirtyDaysAgo) recentWorkouts++;

        workout.exercises?.forEach((ex: any) => {
          uniqueExercises.add(ex.name);
          totalSets += ex.sets?.filter((s: any) => s.completed).length || 0;
        });
      });

      // Normalize metrics (0-100)
      setPerformance({
        strength: Math.min(100, Math.round((uniqueExercises.size / 15) * 100)), // 15 unique exercises for 100%
        endurance: Math.min(100, Math.round((totalSets / 80) * 100)),          // 80 total sets for 100%
        consistency: Math.min(100, Math.round((recentWorkouts / 12) * 100))    // 12 workouts in 30 days for 100%
      });
    });
    return () => unsub();
  }, [user]);

  useEffect(() => {
    if (!user?.uid) return;

    let active = true;

    const loadConnections = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        const connectionIds = userDoc.exists() ? (userDoc.data().connections || []) : [];

        if (!connectionIds.length) {
          if (active) setConnections([]);
          return;
        }

        const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
          if (!active) return;
          const linkedUsers = snapshot.docs
            .map((userSnapshot) => ({ id: userSnapshot.id, ...userSnapshot.data() }))
            .filter((profile) => connectionIds.includes(profile.id));
          setConnections(linkedUsers);
        });

        return unsubUsers;
      } catch (error) {
        console.error("Failed to load connections:", error);
      }
    };

    let cleanup: (() => void) | undefined;
    loadConnections().then((unsubscribe) => {
      cleanup = unsubscribe;
    });

    return () => {
      active = false;
      cleanup?.();
    };
  }, [user?.uid, user?.connectionsCount]);

  const userRank = useMemo(() => {
    if (workoutCount < 5) return "Rookie";
    if (workoutCount < 15) return "Athlete";
    if (workoutCount < 30) return "Elite";
    return "Legend";
  }, [workoutCount]);

  useEffect(() => {
    if (user) {
      setCertifications(user.certifications || []);
      setAchievements(user.achievements || []);
      setFormData({
        headline: user.headline || "Elite Athlete",
        about: user.about || "Dedicated to the pursuit of physical excellence and functional strength.",
        currentGym: user.currentGym || "Independent Athlete",
      });
    }
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    toast.success("Logged out successfully");
    navigate("/auth/login");
  };

  const saveProfileData = async (updates: any) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, "users", user.uid), updates);
      setUser({ ...user, ...updates });
      toast.success("Profile synchronized");
    } catch (e: any) {
      toast.error(e.message || "Sync failed");
    }
  };

  const addCertification = async () => {
    if (!newCert.name || !newCert.issuer) return;
    const updated = [...certifications, newCert];
    setCertifications(updated);
    await saveProfileData({ certifications: updated });
    setEditingField(null);
    setNewCert({ name: "", issuer: "", date: "" });
  };

  const addAchievement = async () => {
    if (!newAch.title) return;
    const updated = [...achievements, newAch];
    setAchievements(updated);
    await saveProfileData({ achievements: updated });
    setEditingField(null);
    setNewAch({ title: "", desc: "", date: "" });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-body">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-[120px]" />
        <div className="absolute top-[20%] -left-[10%] w-[30%] h-[30%] bg-indigo-100/40 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Modern Cover Section */}
        <div className="relative h-64 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-blue-600/20 to-transparent"></div>
          <img 
            src="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=1470&auto=format&fit=crop" 
            className="w-full h-full object-cover opacity-80"
            alt="Cover"
          />
          <div className="absolute inset-0 bg-black/10"></div>
          
          {/* Cover Action */}
          <button className="absolute top-6 right-6 p-2 bg-white/20 backdrop-blur-md rounded-full border border-white/30 text-white hover:bg-white/30 transition-all">
            <Camera className="w-5 h-5" />
          </button>
        </div>

        {/* Profile Card Overlay */}
        <div className="max-w-4xl mx-auto px-4 -mt-32">
          <div className="bg-white/80 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.07)] border border-white/50 p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-end gap-6">
              {/* Avatar */}
              <div className="relative">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-3xl border-4 border-white bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center overflow-hidden shadow-xl group cursor-pointer">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                  ) : (
                    <span className="text-white font-heading text-6xl">{(user?.displayName?.[0] ?? "U").toUpperCase()}</span>
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Camera className="text-white w-8 h-8" />
                  </div>
                </div>
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-white rounded-full shadow-lg"></div>
              </div>

              {/* Identity & Actions */}
              <div className="flex-1 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h1 className="font-heading text-3xl md:text-4xl text-gray-900 tracking-tight flex items-center gap-2">
                      {user?.displayName ?? "Anonymous Athlete"}
                      <Shield className="w-6 h-6 text-blue-500 fill-blue-500/10" />
                    </h1>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-blue-600 font-medium flex items-center gap-2">
                        <Zap className="w-4 h-4 fill-current" />
                        {formData.headline}
                      </p>
                      <span className="text-gray-300">|</span>
                      <p className="text-gray-500 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-red-400" />
                        {formData.currentGym}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => setEditingField(editingField === "basic" ? null : "basic")}
                      className="flex-1 md:flex-none bg-blue-600 text-white px-6 py-2.5 rounded-2xl font-bold text-sm shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                    >
                      <Edit3 className="w-4 h-4" /> Edit Profile
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="p-2.5 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-colors"
                      title="Logout"
                    >
                      <LogOut className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Stats Bar */}
                <div className="grid grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setIsConnectionsOpen(true)}
                    className="text-center md:text-left rounded-2xl hover:bg-blue-50/70 transition-colors p-2 -m-2"
                  >
                    <p className="text-2xl font-heading font-bold text-gray-900">{user?.connectionsCount || 0}</p>
                    <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Connections</p>
                  </button>
                  <div className="text-center md:text-left border-x border-gray-100 px-4">
                    <p className="text-2xl font-heading font-bold text-gray-900">{workoutCount}</p>
                    <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Sessions</p>
                  </div>
                  <div className="text-center md:text-left">
                    <p className="text-2xl font-heading font-bold text-gray-900">{userRank}</p>
                    <p className="text-gray-400 text-[10px] uppercase tracking-widest font-bold">Rank</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Edit Basic Info Modal-like Inline */}
            {editingField === "basic" && (
              <div className="mt-8 p-6 bg-blue-50/50 rounded-3xl border border-blue-100 space-y-4 animate-in slide-in-from-top duration-300">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-blue-900 uppercase ml-1">Headline</label>
                    <input 
                      type="text" value={formData.headline} onChange={(e) => setFormData({...formData, headline: e.target.value})}
                      className="w-full bg-white border border-blue-200 text-gray-900 px-4 py-3 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-blue-900 uppercase ml-1">Current Gym</label>
                    <select 
                      value={formData.currentGym} onChange={(e) => setFormData({...formData, currentGym: e.target.value})}
                      className="w-full bg-white border border-blue-200 text-gray-900 px-4 py-3 rounded-2xl text-sm focus:ring-2 focus:ring-blue-500 outline-none transition-all appearance-none"
                    >
                      {GYM_LIST.map(gym => <option key={gym} value={gym}>{gym}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-blue-900 uppercase ml-1">About Me</label>
                  <textarea 
                    value={formData.about} onChange={(e) => setFormData({...formData, about: e.target.value})}
                    className="w-full bg-white border border-blue-200 text-gray-900 px-4 py-3 rounded-2xl text-sm min-h-[120px] focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => { saveProfileData(formData); setEditingField(null); }} className="flex-1 bg-blue-600 text-white py-3 rounded-2xl font-bold shadow-lg shadow-blue-600/20">Save Changes</button>
                  <button onClick={() => setEditingField(null)} className="flex-1 bg-white text-gray-600 py-3 rounded-2xl font-bold border border-gray-200">Cancel</button>
                </div>
              </div>
            )}
          </div>

          {/* Main Content Grid */}
          <div className="grid md:grid-cols-3 gap-6 mt-8">
            {/* Left Col: About & Focus */}
            <div className="md:col-span-2 space-y-6">
              {/* About Section */}
              <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-xl text-gray-900">About Me</h2>
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">
                    <Calendar className="w-4 h-4" />
                  </div>
                </div>
                <p className="text-gray-600 leading-relaxed text-sm whitespace-pre-wrap">
                  {formData.about}
                </p>
              </section>

              {/* Performance Section (Visual) */}
              <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm overflow-hidden relative">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <TrendingUp className="w-24 h-24 text-blue-600" />
                </div>
                <div className="flex items-center gap-3 mb-6">
                  <h2 className="font-heading text-xl text-gray-900">Performance Matrix</h2>
                  <div className="px-2 py-0.5 bg-blue-600/10 text-blue-600 text-[10px] font-bold rounded-md uppercase tracking-wider">Live Analysis</div>
                </div>
                <div className="space-y-4">
                  {[
                    { label: "Strength", value: performance.strength, color: "bg-blue-600" },
                    { label: "Endurance", value: performance.endurance, color: "bg-indigo-500" },
                    { label: "Consistency", value: performance.consistency, color: "bg-green-500" }
                  ].map((stat, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                        <span className="text-gray-500">{stat.label}</span>
                        <span className="text-gray-900">{stat.value}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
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

            {/* Right Col: Certs & Achievements */}
            <div className="space-y-6">
              {/* Certifications Card */}
              <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading text-xl text-gray-900">Badges</h2>
                  <button onClick={() => setEditingField("cert")} className="text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition-colors">
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {editingField === "cert" && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
                    <input type="text" placeholder="Certificate Name" value={newCert.name} onChange={(e) => setNewCert({...newCert, name: e.target.value})} className="w-full bg-white border border-gray-200 px-3 py-2 rounded-xl text-sm" />
                    <input type="text" placeholder="Issuer" value={newCert.issuer} onChange={(e) => setNewCert({...newCert, issuer: e.target.value})} className="w-full bg-white border border-gray-200 px-3 py-2 rounded-xl text-sm" />
                    <div className="flex gap-2">
                      <button onClick={addCertification} className="flex-1 bg-blue-600 text-white py-2 rounded-xl font-bold text-xs">Add</button>
                      <button onClick={() => setEditingField(null)} className="flex-1 bg-white text-gray-500 py-2 rounded-xl font-bold text-xs border border-gray-200">Cancel</button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {certifications.length === 0 && !editingField && (
                    <div className="text-center py-4 px-2 border-2 border-dashed border-gray-100 rounded-2xl">
                      <Award className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                      <p className="text-gray-400 text-xs">No certifications yet</p>
                    </div>
                  )}
                  {certifications.map((cert, i) => (
                    <div key={i} className="group relative flex items-start gap-3 p-3 rounded-2xl hover:bg-white transition-colors">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0 text-blue-600 group-hover:scale-110 transition-transform">
                        <Award className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{cert.name}</p>
                        <p className="text-[10px] text-gray-500 uppercase font-medium">{cert.issuer}</p>
                      </div>
                      <button onClick={() => {
                        const updated = certifications.filter((_, idx) => idx !== i);
                        setCertifications(updated);
                        saveProfileData({ certifications: updated });
                      }} className="absolute -top-1 -right-1 p-1 bg-red-100 text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>

              {/* Achievements Card */}
              <section className="bg-white/60 backdrop-blur-xl rounded-3xl p-6 border border-white/50 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-heading text-xl text-gray-900">Milestones</h2>
                  <button onClick={() => setEditingField("achieve")} className="text-blue-600 hover:bg-blue-50 p-2 rounded-xl transition-colors">
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {editingField === "achieve" && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
                    <input type="text" placeholder="Milestone Title" value={newAch.title} onChange={(e) => setNewAch({...newAch, title: e.target.value})} className="w-full bg-white border border-gray-200 px-3 py-2 rounded-xl text-sm" />
                    <textarea placeholder="Brief details..." value={newAch.desc} onChange={(e) => setNewAch({...newAch, desc: e.target.value})} className="w-full bg-white border border-gray-200 px-3 py-2 rounded-xl text-sm" />
                    <div className="flex gap-2">
                      <button onClick={addAchievement} className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold text-xs">Add</button>
                      <button onClick={() => setEditingField(null)} className="flex-1 bg-white text-gray-500 py-3 rounded-xl font-bold text-xs border border-gray-200">Cancel</button>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {achievements.length === 0 && !editingField && (
                    <div className="text-center py-4 px-2 border-2 border-dashed border-gray-100 rounded-2xl">
                      <Star className="w-8 h-8 text-gray-200 mx-auto mb-2" />
                      <p className="text-gray-400 text-xs">No milestones reached</p>
                    </div>
                  )}
                  {achievements.map((ach, i) => (
                    <div key={i} className="group relative flex items-start gap-3 p-3 rounded-2xl hover:bg-white transition-colors">
                      <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center flex-shrink-0 text-indigo-600 group-hover:scale-110 transition-transform">
                        <Star className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 truncate">{ach.title}</p>
                        <p className="text-[10px] text-gray-500 line-clamp-1">{ach.desc}</p>
                      </div>
                      <button onClick={() => {
                        const updated = achievements.filter((_, idx) => idx !== i);
                        setAchievements(updated);
                        saveProfileData({ achievements: updated });
                      }} className="absolute -top-1 -right-1 p-1 bg-red-100 text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>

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
                  <X className="w-6 h-6 text-gray-400" />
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
