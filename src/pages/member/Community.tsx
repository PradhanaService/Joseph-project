import { useState, useEffect, useMemo } from "react";
import { collection, doc, updateDoc, onSnapshot, arrayUnion, getDoc, addDoc, serverTimestamp, query, orderBy, limit } from "firebase/firestore";
import { db } from "../../firebase/config";
import { Search, UserPlus, Check, Users, Shield, Zap, TrendingUp, Sparkles, XCircle, Plus, Image as ImageIcon, Send, MessageSquare, Heart, Share2, ChevronRight, Dumbbell, History, Globe, UserCheck, Trash2, Tag } from "lucide-react";
import { useAuthStore } from "../../store/authStore";
import { toast } from "react-hot-toast";
import { Link } from "react-router-dom";
import { EXERCISE_LIBRARY, MUSCLE_GROUPS } from "../../data/exerciseLibrary";

export default function CommunityFeed() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'feed' | 'network'>('feed');
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [connectedIds, setConnectedIds] = useState<Set<string>>(new Set());
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Post Creation State
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [postStep, setPostStep] = useState(1);
  const [postType, setPostType] = useState<'text' | 'workout'>('text');
  const [postContent, setPostContent] = useState("");
  const [postImage, setPostImage] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("");
  const [selectedExercise, setSelectedExercise] = useState("");
  const [workoutData, setWorkoutData] = useState<{name: string, reps: string, sets: string}[]>([]);
  const [currentEntry, setCurrentEntry] = useState({ reps: "", sets: "" });

  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }
    
    // Fetch initial connections
    const fetchConnections = async () => {
      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));
        if (userDoc.exists()) {
          const connections = userDoc.data().connections || [];
          setConnectedIds(new Set(connections));
        }
      } catch (error) {
        console.error("Error fetching connections:", error);
      }
    };
    fetchConnections();

    // Real-time listener for ALL users
    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      const users = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(u => u.id !== user.uid);
      setSuggestedUsers(users);
      setLoading(false);
    });

    // Real-time listener for Posts
    const qPosts = query(collection(db, "posts"), orderBy("timestamp", "desc"), limit(20));
    const unsubPosts = onSnapshot(qPosts, (snapshot) => {
      setPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubUsers();
      unsubPosts();
    };
  }, [user?.uid]);

  // Handle Search
  useEffect(() => {
    if (!searchQuery.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    const timer = setTimeout(() => {
      const query = searchQuery.toLowerCase();
      const filtered = suggestedUsers.filter(u => 
        (u.displayName || "").toLowerCase().includes(query) ||
        (u.name || "").toLowerCase().includes(query) ||
        (u.headline || "").toLowerCase().includes(query)
      );
      setSearchResults(filtered);
      setIsSearching(false);
    }, 150);

    return () => clearTimeout(timer);
  }, [searchQuery, suggestedUsers]);

  const handleCreatePost = async () => {
    if (!user?.uid) return;
    if (postType === 'text' && !postContent.trim() && !postImage) {
      toast.error("Please add some content or an image");
      return;
    }

    const postData = {
      userId: user.uid,
      userName: user.displayName || "Athlete",
      userPhoto: user.photoURL || null,
      userGym: user.currentGym || "Independent Athlete",
      type: postType,
      content: postContent,
      imageUrl: postImage,
      workout: postType === 'workout' ? workoutData : null,
      timestamp: serverTimestamp(),
      likes: 0,
      comments: 0
    };

    try {
      await addDoc(collection(db, "posts"), postData);
      toast.success("Post synchronized with the network!");
      resetPostModal();
    } catch (e) {
      toast.error("Failed to share post");
    }
  };

  const resetPostModal = () => {
    setIsPostModalOpen(false);
    setPostStep(1);
    setPostContent("");
    setPostImage("");
    setWorkoutData([]);
    setSelectedMuscle("");
    setSelectedExercise("");
    setCurrentEntry({ reps: "", sets: "" });
  };

  const handleConnect = async (targetUserId: string) => {
    if (!user?.uid) return;
    setConnectedIds(prev => new Set(prev).add(targetUserId));
    try {
      await updateDoc(doc(db, "users", user.uid), { connections: arrayUnion(targetUserId) });
      const newCount = (user.connectionsCount || 0) + 1;
      setUser({ ...user, connectionsCount: newCount });
      await updateDoc(doc(db, "users", user.uid), { connectionsCount: newCount });
      toast.success("Synchronized with athlete");
    } catch (e) {
      setConnectedIds(prev => { const n = new Set(prev); n.delete(targetUserId); return n; });
    }
  };

  const handleLike = async (postId: string, currentLikes: number) => {
    if (!user?.uid) return;
    try {
      await updateDoc(doc(db, "posts", postId), {
        likes: (currentLikes || 0) + 1
      });
    } catch (e) {
      toast.error("Failed to sync like");
    }
  };

  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [activePostId, setActivePostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");
  const [postComments, setPostComments] = useState<any[]>([]);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatPartner, setChatPartner] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState("");

  const handleAddComment = async () => {
    if (!user?.uid || !activePostId || !commentText.trim()) return;
    try {
      await addDoc(collection(db, "posts", activePostId, "comments"), {
        userId: user.uid,
        userName: user.displayName || "Athlete",
        userPhoto: user.photoURL,
        text: commentText,
        timestamp: serverTimestamp()
      });
      await updateDoc(doc(db, "posts", activePostId), {
        comments: (posts.find(p => p.id === activePostId)?.comments || 0) + 1
      });
      setCommentText("");
      toast.success("Comment deployed");
    } catch (e) {
      toast.error("Failed to post comment");
    }
  };

  const openComments = (postId: string) => {
    setActivePostId(postId);
    setIsCommentModalOpen(true);
    const unsub = onSnapshot(query(collection(db, "posts", postId, "comments"), orderBy("timestamp", "asc")), (snap) => {
      setPostComments(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  };

  const openChat = (partner: any) => {
    setChatPartner(partner);
    setIsChatOpen(true);
    // Unique chat ID based on UIDs
    const chatId = [user?.uid, partner.id].sort().join("_");
    const unsub = onSnapshot(query(collection(db, "chats", chatId, "messages"), orderBy("timestamp", "asc"), limit(50)), (snap) => {
      setChatMessages(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  };

  const handleSendMessage = async () => {
    if (!user?.uid || !chatPartner || !newMessage.trim()) return;
    const chatId = [user.uid, chatPartner.id].sort().join("_");
    try {
      await addDoc(collection(db, "chats", chatId, "messages"), {
        senderId: user.uid,
        text: newMessage,
        timestamp: serverTimestamp()
      });
      setNewMessage("");
    } catch (e) {
      toast.error("Transmission failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-32 font-body overflow-x-hidden">
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] right-[-10%] w-[50%] h-[50%] bg-blue-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[5%] left-[-10%] w-[40%] h-[40%] bg-indigo-100/30 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 px-5 pt-12">
        <header className="mb-8">
          <p className="text-blue-600 font-bold text-[10px] uppercase tracking-[0.25em] mb-1">Global Community</p>
          <h1 className="font-heading text-4xl text-gray-900 tracking-tight flex items-center gap-3">
            ATHLETE NETWORK
            <Users className="w-6 h-6 text-blue-500/30" />
          </h1>
        </header>

        {/* Custom Tabs */}
        <div className="flex bg-white/60 backdrop-blur-xl border border-white/50 rounded-3xl p-1.5 mb-8 shadow-sm">
          <button 
            onClick={() => setActiveTab('feed')}
            className={`flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${activeTab === 'feed' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-400'}`}
          >
            <Globe className="w-4 h-4" /> FEED
          </button>
          <button 
            onClick={() => setActiveTab('network')}
            className={`flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 text-xs font-bold transition-all ${activeTab === 'network' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-gray-400'}`}
          >
            <UserCheck className="w-4 h-4" /> ATHLETES
          </button>
        </div>

        {activeTab === 'feed' ? (
          <div className="space-y-6">
            {/* Share Something Prompt */}
            <div 
              onClick={() => setIsPostModalOpen(true)}
              className="bg-white/80 backdrop-blur-2xl border border-white/50 rounded-[2rem] p-6 shadow-xl shadow-blue-500/5 flex items-center gap-4 cursor-pointer hover:bg-white transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6" />
              </div>
              <p className="text-gray-400 font-medium text-sm">Share your progress, athlete...</p>
              <div className="ml-auto flex gap-2">
                <ImageIcon className="w-5 h-5 text-gray-300" />
                <Dumbbell className="w-5 h-5 text-gray-300" />
              </div>
            </div>

            {/* Feed Posts */}
            {posts.map((post) => (
              <div key={post.id} className="bg-white/80 backdrop-blur-2xl border border-white/50 rounded-[2.5rem] p-6 shadow-[0_8px_32px_0_rgba(31,38,135,0.05)] animate-fade-in-up">
                <div className="flex items-center gap-4 mb-5">
                  <Link to={`/member/athlete/${post.userId}`} className="flex items-center gap-4 group">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-heading text-xl shadow-lg shadow-blue-500/10 group-hover:rotate-3 transition-transform">
                      {post.userPhoto ? <img src={post.userPhoto} className="w-full h-full object-cover rounded-2xl" /> : post.userName?.[0]}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-heading text-lg text-gray-900 leading-none uppercase tracking-tight group-hover:text-blue-600 transition-colors">{post.userName}</h3>
                        {user?.currentGym && post.userGym === user.currentGym && (
                          <span className="px-2 py-0.5 bg-blue-600 text-white text-[8px] font-bold rounded-md tracking-tighter uppercase shadow-sm">Gym Mate</span>
                        )}
                      </div>
                      <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{post.timestamp?.toDate().toLocaleDateString() || "Just now"}</p>
                    </div>
                  </Link>
                  <button className="ml-auto text-gray-300 hover:text-gray-900 transition-colors">
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>

                {post.content && <p className="text-gray-600 text-sm leading-relaxed mb-4">{post.content}</p>}
                
                {post.imageUrl && (
                  <div className="rounded-[2rem] overflow-hidden mb-4 border border-gray-100 shadow-sm">
                    <img src={post.imageUrl} className="w-full object-cover" />
                  </div>
                )}

                {post.type === 'workout' && post.workout && (
                  <div className="bg-blue-50/50 rounded-[2rem] p-5 border border-blue-100/50 mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-4 h-4 text-blue-600 fill-current" />
                      <span className="text-[10px] font-bold text-blue-600 uppercase tracking-[0.2em]">Workout Summary</span>
                    </div>
                    <div className="space-y-3">
                      {post.workout.map((ex: any, i: number) => (
                        <div key={i} className="flex items-center justify-between">
                          <span className="text-gray-900 text-xs font-bold uppercase tracking-tight">{ex.name}</span>
                          <span className="text-blue-600 text-[10px] font-bold bg-white px-3 py-1 rounded-full shadow-sm">{ex.sets} SETS × {ex.reps} REPS</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {post.type === 'product' && (
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2rem] p-6 shadow-xl shadow-blue-500/20 mb-4 text-white relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-white/20 transition-all"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-4">
                        <Tag className="w-4 h-4 text-blue-200" />
                        <span className="text-[10px] font-bold text-blue-200 uppercase tracking-[0.2em]">Official Marketplace</span>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-5">
                        {post.productImage && (
                          <div className="w-full sm:w-24 h-24 rounded-2xl overflow-hidden border border-white/20 shadow-lg">
                            <img src={post.productImage} className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1">
                          <h4 className="font-heading text-xl leading-tight mb-1 uppercase tracking-tight">{post.productName}</h4>
                          <p className="text-blue-100 text-sm font-bold mb-4">{post.productPrice}</p>
                          <button 
                            onClick={async () => {
                              if(!user?.uid) return;
                              try {
                                await addDoc(collection(db, "orders"), {
                                  buyer: user.displayName || "Athlete",
                                  amount: post.productPrice,
                                  product: post.productName,
                                  status: "pending",
                                  timestamp: serverTimestamp()
                                });
                                toast.success("Order request deployed to vendor!");
                              } catch(e) {
                                toast.error("Deployment failed");
                              }
                            }}
                            className="w-full py-3 bg-white text-blue-600 rounded-xl font-bold text-[10px] uppercase tracking-widest hover:bg-blue-50 transition-all shadow-lg active:scale-95"
                          >
                            DEPLOY ORDER NOW
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-6 pt-2">
                  <button 
                    onClick={() => handleLike(post.id, post.likes)}
                    className="flex items-center gap-2 text-gray-400 hover:text-blue-600 transition-colors group active:scale-90"
                  >
                    <Heart className={`w-5 h-5 ${post.likes > 0 ? 'fill-blue-600 text-blue-600' : ''}`} />
                    <span className="text-xs font-bold">{post.likes}</span>
                  </button>
                  <button onClick={() => openComments(post.id)} className="flex items-center gap-2 text-gray-400 hover:text-blue-600 transition-colors">
                    <MessageSquare className="w-5 h-5" />
                    <span className="text-xs font-bold">{post.comments}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-8">
            {/* Premium Search Bar */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[2.5rem] blur opacity-10 group-focus-within:opacity-25 transition-opacity"></div>
              <div className="relative flex items-center bg-white/80 backdrop-blur-3xl border border-white/50 rounded-[2.5rem] shadow-2xl shadow-blue-500/5">
                <Search className="absolute left-7 w-5 h-5 text-gray-400 group-focus-within:text-blue-600 transition-colors" />
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Discover athletes by name, email or headline..."
                  className="w-full bg-transparent py-6 pl-16 pr-8 text-gray-900 text-sm outline-none placeholder:text-gray-400 font-medium"
                />
                {isSearching && (
                  <div className="absolute right-7">
                    <div className="w-5 h-5 border-2 border-blue-600/10 border-t-blue-600 rounded-full animate-spin"></div>
                  </div>
                )}
              </div>
            </div>

            {/* Athlete Grid with proper conditional rendering */}
            {searchQuery.trim() ? (
              <div className="space-y-8">
                {isSearching ? (
                  <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <div className="w-10 h-10 border-4 border-blue-600/10 border-t-blue-600 rounded-full animate-spin"></div>
                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest">Searching Network...</p>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {searchResults.map((profile) => {
                      const isConnected = connectedIds.has(profile.id);
                      return (
                        <div key={profile.id} className="bg-white/60 backdrop-blur-xl border border-white/50 rounded-[2rem] p-5 flex items-center justify-between hover:scale-[1.02] transition-all group overflow-hidden relative">
                          <Link to={`/member/athlete/${profile.id}`} className="flex items-center gap-5 flex-1 min-w-0">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-heading text-2xl shadow-lg shadow-blue-500/20 group-hover:rotate-3 transition-transform">
                              {profile.photoURL ? <img src={profile.photoURL} className="w-full h-full object-cover rounded-2xl" /> : (profile.displayName?.[0] || profile.name?.[0] || profile.email?.[0] || "?")}
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-gray-900 font-heading text-lg tracking-tight truncate flex items-center gap-2">
                                {profile.displayName || profile.name || profile.email?.split('@')[0] || "Athlete"}
                                {profile.verified && <Shield className="w-3.5 h-3.5 text-blue-500 fill-blue-500/10" />}
                              </h3>
                              <p className="text-blue-600/70 text-[10px] font-bold uppercase tracking-widest">{profile.headline || "Elite Competitor"}</p>
                            </div>
                          </Link>
                          <div className="flex items-center gap-2">
                            <button onClick={() => openChat(profile)} className="p-3 bg-white text-blue-600 rounded-2xl border border-blue-100 hover:bg-blue-50 transition-colors"><MessageSquare className="w-5 h-5" /></button>
                            {isConnected ? (
                              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><UserCheck className="w-5 h-5" /></div>
                            ) : (
                              <button onClick={() => handleConnect(profile.id)} className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/20 active:scale-90 transition-all"><Plus className="w-5 h-5" /></button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 px-8 bg-white/40 backdrop-blur-md rounded-[3rem] border-2 border-dashed border-gray-100 text-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center text-gray-200 mb-6 transition-transform">
                      <XCircle className="w-12 h-12" />
                    </div>
                    <h3 className="text-gray-900 font-heading text-2xl mb-2 tracking-tight uppercase">No Athletes Detected</h3>
                    <p className="text-gray-400 text-sm max-w-xs mx-auto leading-relaxed">
                      We couldn't find any athletes matching "{searchQuery}". Try a different name or email.
                    </p>
                    <button 
                      onClick={() => setSearchQuery("")}
                      className="mt-8 text-blue-600 text-xs font-bold uppercase tracking-widest hover:underline"
                    >
                      Clear Search
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-8">
                {suggestedUsers.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {suggestedUsers.map((profile) => {
                      const isConnected = connectedIds.has(profile.id);
                      return (
                        <div key={profile.id} className="bg-white/60 backdrop-blur-xl border border-white/50 rounded-[2rem] p-5 flex items-center justify-between hover:scale-[1.02] transition-all group overflow-hidden relative">
                          <Link to={`/member/athlete/${profile.id}`} className="flex items-center gap-5 flex-1 min-w-0">
                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-heading text-2xl shadow-lg shadow-blue-500/20 group-hover:rotate-3 transition-transform">
                              {profile.photoURL ? <img src={profile.photoURL} className="w-full h-full object-cover rounded-2xl" /> : (profile.displayName?.[0] || profile.name?.[0] || profile.email?.[0] || "?")}
                            </div>
                            <div className="min-w-0">
                              <h3 className="text-gray-900 font-heading text-lg tracking-tight truncate flex items-center gap-2">
                                {profile.displayName || profile.name || profile.email?.split('@')[0] || "Athlete"}
                                {profile.verified && <Shield className="w-3.5 h-3.5 text-blue-500 fill-blue-500/10" />}
                              </h3>
                              <p className="text-blue-600/70 text-[10px] font-bold uppercase tracking-widest">{profile.headline || "Elite Competitor"}</p>
                            </div>
                          </Link>
                          <div className="flex items-center gap-2">
                            <button onClick={() => openChat(profile)} className="p-3 bg-white text-blue-600 rounded-2xl border border-blue-100 hover:bg-blue-50 transition-colors"><MessageSquare className="w-5 h-5" /></button>
                            {isConnected ? (
                              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl"><UserCheck className="w-5 h-5" /></div>
                            ) : (
                              <button onClick={() => handleConnect(profile.id)} className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/20 active:scale-90 transition-all"><Plus className="w-5 h-5" /></button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 px-8 bg-white/40 backdrop-blur-md rounded-[3rem] border-2 border-dashed border-gray-100 text-center">
                    <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center text-gray-200 mb-6">
                      <Users className="w-12 h-12" />
                    </div>
                    <h3 className="text-gray-900 font-heading text-2xl mb-2 tracking-tight uppercase">Network Offline</h3>
                    <p className="text-gray-400 text-sm max-w-xs mx-auto leading-relaxed">
                      You are currently the first athlete in this sector. Invite others to join the network!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Creation Modal */}
      {isPostModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={resetPostModal}></div>
          <div className="relative w-full max-w-lg bg-white rounded-[3rem] p-8 shadow-2xl animate-scale-in max-h-[90vh] overflow-y-auto">
            <header className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-blue-600 font-bold text-[10px] uppercase tracking-widest mb-1">New Entry</p>
                <h2 className="font-heading text-3xl text-gray-900 tracking-tight">CREATE POST</h2>
              </div>
              <button onClick={resetPostModal} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><XCircle className="w-6 h-6 text-gray-400" /></button>
            </header>

            {postStep === 1 && (
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => { setPostType('text'); setPostStep(2); }}
                  className="p-8 bg-blue-50 rounded-[2.5rem] flex flex-col items-center gap-3 hover:bg-blue-100 transition-colors group"
                >
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform"><MessageSquare className="w-7 h-7" /></div>
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">TEXT / IMAGE</span>
                </button>
                <button 
                  onClick={() => { setPostType('workout'); setPostStep(2); }}
                  className="p-8 bg-indigo-50 rounded-[2.5rem] flex flex-col items-center gap-3 hover:bg-indigo-100 transition-colors group"
                >
                  <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-indigo-600 shadow-sm group-hover:scale-110 transition-transform"><Dumbbell className="w-7 h-7" /></div>
                  <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">WORKOUT</span>
                </button>
              </div>
            )}

            {postStep === 2 && postType === 'text' && (
              <div className="space-y-6">
                <textarea 
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="What's your vision today?"
                  className="w-full h-32 bg-gray-50 border-none rounded-3xl p-5 text-gray-900 outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none"
                />
                <input 
                  type="text"
                  value={postImage}
                  onChange={(e) => setPostImage(e.target.value)}
                  placeholder="Image URL (optional)"
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm outline-none"
                />
                <button onClick={handleCreatePost} className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-heading text-lg tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                  <Send className="w-5 h-5" /> BROADCAST
                </button>
              </div>
            )}

            {postStep === 2 && postType === 'workout' && (
              <div className="space-y-4">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Choose Target Area</p>
                <div className="grid grid-cols-3 gap-2">
                  {MUSCLE_GROUPS.map(muscle => (
                    <button 
                      key={muscle}
                      onClick={() => { setSelectedMuscle(muscle); setPostStep(3); }}
                      className="py-3 px-2 bg-gray-50 rounded-2xl text-[10px] font-bold text-gray-500 hover:bg-blue-600 hover:text-white transition-all uppercase tracking-tight"
                    >
                      {muscle}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {postStep === 3 && postType === 'workout' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button onClick={() => setPostStep(2)} className="text-blue-600 text-[10px] font-bold uppercase tracking-widest">← Back</button>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{selectedMuscle}</p>
                </div>
                <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-2">
                  {EXERCISE_LIBRARY[selectedMuscle].map(ex => (
                    <button 
                      key={ex.name}
                      onClick={() => { setSelectedExercise(ex.name); setPostStep(4); }}
                      className="py-4 px-5 bg-gray-50 rounded-2xl text-left text-xs font-bold text-gray-700 hover:bg-indigo-600 hover:text-white transition-all uppercase tracking-tight flex items-center justify-between group"
                    >
                      {ex.name}
                      <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {postStep === 4 && postType === 'workout' && (
              <div className="space-y-6">
                <div className="bg-indigo-50 p-5 rounded-3xl">
                  <h4 className="text-indigo-600 font-heading text-xl leading-none mb-1 uppercase tracking-tight">{selectedExercise}</h4>
                  <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest">Entry Verification</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Total Sets</label>
                    <input 
                      type="number" 
                      placeholder="0"
                      value={currentEntry.sets}
                      onChange={(e) => setCurrentEntry({ ...currentEntry, sets: e.target.value })}
                      className="w-full bg-gray-50 p-4 rounded-2xl outline-none font-bold text-xl text-center"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Reps per set</label>
                    <input 
                      type="number" 
                      placeholder="0"
                      value={currentEntry.reps}
                      onChange={(e) => setCurrentEntry({ ...currentEntry, reps: e.target.value })}
                      className="w-full bg-gray-50 p-4 rounded-2xl outline-none font-bold text-xl text-center"
                    />
                  </div>
                </div>
                <button 
                  onClick={() => {
                    if(!currentEntry.reps || !currentEntry.sets) return;
                    setWorkoutData([...workoutData, { name: selectedExercise, reps: currentEntry.reps, sets: currentEntry.sets }]);
                    setCurrentEntry({ reps: "", sets: "" });
                    setPostStep(5);
                  }}
                  className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-heading text-lg tracking-widest shadow-xl shadow-indigo-600/20 active:scale-95 transition-all"
                >
                  ADD EXERCISE
                </button>
              </div>
            )}

            {postStep === 5 && postType === 'workout' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Session Summary</p>
                  <button onClick={() => setPostStep(2)} className="text-blue-600 text-[10px] font-bold uppercase">+ Add More</button>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                  {workoutData.map((ex, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl">
                      <span className="text-xs font-bold text-gray-700 uppercase tracking-tight">{ex.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-blue-600 text-[10px] font-bold">{ex.sets} SETS × {ex.reps} REPS</span>
                        <button onClick={() => setWorkoutData(workoutData.filter((_, idx) => idx !== i))} className="text-red-400"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  ))}
                </div>
                <button onClick={handleCreatePost} className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-heading text-lg tracking-widest shadow-xl shadow-blue-600/20 active:scale-95 transition-all flex items-center justify-center gap-2">
                  <Send className="w-5 h-5" /> SYNC SESSION
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Comment Modal */}
      {isCommentModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center p-0 sm:p-5">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setIsCommentModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-t-[3rem] sm:rounded-[3rem] p-8 shadow-2xl animate-slide-up sm:animate-scale-in max-h-[80vh] flex flex-col">
            <header className="mb-6 flex items-center justify-between">
              <h3 className="font-heading text-2xl text-gray-900 tracking-tight">COMMENTS</h3>
              <button onClick={() => setIsCommentModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full"><XCircle className="w-6 h-6 text-gray-400" /></button>
            </header>
            
            <div className="flex-1 overflow-y-auto space-y-4 pr-2 mb-6">
              {postComments.length === 0 && <p className="text-center text-gray-400 py-12 text-sm italic">No discussions yet. Be the first to analyze!</p>}
              {postComments.map((comment) => (
                <div key={comment.id} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold shrink-0">
                    {comment.userPhoto ? <img src={comment.userPhoto} className="w-full h-full object-cover rounded-xl" /> : comment.userName?.[0]}
                  </div>
                  <div className="bg-gray-50 rounded-2xl p-4 flex-1">
                    <p className="text-[10px] font-bold text-blue-600 uppercase mb-1">{comment.userName}</p>
                    <p className="text-gray-600 text-sm">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 p-2 bg-gray-50 rounded-2xl items-center">
              <input 
                type="text" 
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Share your insights..."
                className="flex-1 bg-transparent border-none outline-none text-sm px-2"
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
              />
              <button onClick={handleAddComment} className="p-3 bg-blue-600 text-white rounded-xl active:scale-95 transition-all"><Send className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      )}

      {/* Chat Interface (Slide-over) */}
      {isChatOpen && chatPartner && (
        <div className="fixed inset-y-0 right-0 w-full sm:max-w-md z-[120] bg-white shadow-2xl flex flex-col animate-slide-left">
          <header className="p-6 border-b border-gray-100 flex items-center gap-4">
            <button onClick={() => setIsChatOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><ChevronRight className="w-5 h-5 rotate-180" /></button>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white font-bold">
              {chatPartner.photoURL ? <img src={chatPartner.photoURL} className="w-full h-full object-cover rounded-xl" /> : chatPartner.displayName?.[0]}
            </div>
            <div>
              <h4 className="font-heading text-lg text-gray-900 leading-none uppercase tracking-tight">{chatPartner.displayName || "Athlete"}</h4>
              <p className="text-green-500 text-[10px] font-bold uppercase tracking-widest mt-1 animate-pulse">Encrypted Uplink Active</p>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50/50">
            {chatMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-[1.5rem] text-sm shadow-sm ${
                  msg.senderId === user?.uid ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-white text-gray-600 border border-gray-100 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 border-t border-gray-100 bg-white">
            <div className="flex gap-3">
              <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Secure transmission..."
                className="flex-1 bg-gray-50 border-none outline-none rounded-2xl px-5 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button onClick={handleSendMessage} className="p-4 bg-blue-600 text-white rounded-2xl shadow-lg shadow-blue-600/20 active:scale-95 transition-all"><Send className="w-5 h-5" /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
