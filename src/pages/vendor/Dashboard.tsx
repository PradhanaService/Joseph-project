import { useState, useEffect } from "react";
import { DollarSign, ShoppingCart, Package, BarChart2, AlertTriangle, PlusCircle, LogOut, RefreshCw, CheckCircle2, XCircle, Tag, Info } from "lucide-react";
import { StatCard } from "../../components/StatCard";
import { auth, db } from "../../firebase/config";
import { collection, addDoc, serverTimestamp, query, orderBy, limit, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { useAuthStore } from "../../store/authStore";
import { toast } from "react-hot-toast";

const statusColor: Record<string, string> = {
  delivered: "text-green-500 border-green-500/40 bg-green-50",
  shipped: "text-[#FFC107] border-[#FFC107]/40 bg-amber-50",
  processing: "text-blue-500 border-blue-500/40 bg-blue-50",
  pending: "text-purple-500 border-purple-500/40 bg-purple-50",
  cancelled: "text-[#FF2D2D] border-[#FF2D2D]/40 bg-red-50",
};

export default function VendorDashboard() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  
  // New Product State
  const [newProduct, setNewProduct] = useState({
    name: "",
    price: "",
    description: "",
    image: ""
  });

  useEffect(() => {
    // Real-time listener for Orders
    const qOrders = query(collection(db, "orders"), orderBy("timestamp", "desc"), limit(20));
    const unsubOrders = onSnapshot(qOrders, (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    // Real-time listener for Products
    const qProducts = query(collection(db, "products"), orderBy("timestamp", "desc"));
    const unsubProducts = onSnapshot(qProducts, (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubOrders();
      unsubProducts();
    };
  }, []);

  const handleLogout = async () => {
    try {
      await auth.signOut();
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price) {
      toast.error("Product name and price are required");
      return;
    }

    try {
      // 1. Add to Products Collection
      const productData = {
        ...newProduct,
        vendorId: user?.uid || "vendor-id",
        vendorName: "MuscleTech Supplements",
        timestamp: serverTimestamp()
      };
      const productRef = await addDoc(collection(db, "products"), productData);

      // 2. Push to Community Feed as a Product Post
      await addDoc(collection(db, "posts"), {
        userId: user?.uid || "vendor-id",
        userName: "MuscleTech Supplements",
        userPhoto: "https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=100&h=100&fit=crop",
        userGym: "Official Vendor",
        type: "product",
        productId: productRef.id,
        content: `🔥 NEW PRODUCT ARRIVAL: ${newProduct.name}! \n\n${newProduct.description}`,
        productName: newProduct.name,
        productPrice: newProduct.price,
        productImage: newProduct.image,
        timestamp: serverTimestamp(),
        likes: 0,
        likedBy: [],
        comments: 0
      });

      toast.success("Product launched and shared with community!");
      setIsProductModalOpen(false);
      setNewProduct({ name: "", price: "", description: "", image: "" });
    } catch (e) {
      toast.error("Failed to launch product");
    }
  };

  const simulateOrder = async () => {
    setIsSimulating(true);
    const names = ["Karthik Raj", "Priya Nair", "Sundar Vel", "Rohan Mehta", "Sanya Iyer"];
    const productsList = ["Whey Protein 2kg", "Creatine 500g", "Pre-Workout Elite", "Omega 3 Fish Oil"];
    const prices = ["₹1,999", "₹899", "₹2,499", "₹1,299"];
    
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomProduct = productsList[Math.floor(Math.random() * productsList.length)];
    const randomPrice = prices[Math.floor(Math.random() * prices.length)];

    try {
      await addDoc(collection(db, "orders"), {
        buyer: randomName,
        amount: randomPrice,
        product: randomProduct,
        status: "processing",
        timestamp: serverTimestamp()
      });
      toast.success(`Incoming order from ${randomName} detected!`);
    } catch (e) {
      toast.error("Simulation failed");
    } finally {
      setIsSimulating(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: "processing" | "cancelled") => {
    try {
      await updateDoc(doc(db, "orders", orderId), { status });
      toast.success(status === "processing" ? "Order confirmed" : "Order cancelled");
    } catch (error) {
      toast.error("Failed to update order");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-body">
      {/* Background blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-5%] left-[-10%] w-[50%] h-[50%] bg-blue-50/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-5%] right-[-10%] w-[45%] h-[45%] bg-indigo-50/30 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10 px-6 pt-12 max-w-7xl mx-auto">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <p className="text-blue-600 font-bold text-[10px] uppercase tracking-[0.25em] mb-1">Commercial Hub</p>
            <h1 className="font-heading text-4xl text-gray-900 tracking-tight flex items-center gap-3">
              VENDOR DASHBOARD
              <Package className="w-6 h-6 text-blue-500/30" />
            </h1>
            <p className="text-gray-400 text-xs mt-1 font-medium italic">Managing MuscleTech Supplements</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={simulateOrder}
              disabled={isSimulating}
              className="flex items-center gap-2 bg-indigo-50 text-indigo-600 font-bold px-5 py-2.5 rounded-2xl hover:bg-indigo-100 transition-all text-xs border border-indigo-100 shadow-sm disabled:opacity-50"
            >
              {isSimulating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShoppingCart className="w-4 h-4" />}
              SIMULATE ORDER
            </button>
            <button 
              onClick={() => setIsProductModalOpen(true)}
              className="flex items-center gap-2 bg-blue-600 text-white font-bold px-5 py-2.5 rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 text-xs"
            >
              <PlusCircle className="w-4 h-4" /> ADD PRODUCT
            </button>
            <button 
              onClick={handleLogout}
              className="p-2.5 bg-white text-red-500 border border-red-100 rounded-2xl hover:bg-red-50 transition-all shadow-sm"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Revenue" value="₹1.23L" icon={<DollarSign className="w-6 h-6" />} trend="+18% this month" />
          <StatCard title="Orders Today" value={orders.length + 15} icon={<ShoppingCart className="w-6 h-6" />} />
          <StatCard title="Pending Orders" value={orders.filter(o => o.status === 'processing' || o.status === 'pending').length} icon={<Package className="w-6 h-6" />} trend="Needs attention" />
          <StatCard title="Products Listed" value={products.length + 58} icon={<BarChart2 className="w-6 h-6" />} />
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-8 border border-white shadow-[0_8px_32px_0_rgba(31,38,135,0.05)] overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-heading text-lg text-gray-900 tracking-tight uppercase">Incoming Orders</h3>
              <span className="bg-blue-50 text-blue-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider animate-pulse">Live Sync Active</span>
            </div>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-200 mb-4">
                    <ShoppingCart className="w-8 h-8" />
                  </div>
                  <p className="text-gray-400 text-sm italic font-medium">No orders in current sector...</p>
                </div>
              ) : (
                orders.map((o) => (
                  <div key={o.id} className="group p-5 bg-[#F8FAFC]/50 rounded-[2rem] border border-transparent hover:border-blue-100 hover:bg-white hover:shadow-lg transition-all animate-fade-in">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4 min-w-0">
                      <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-600 shadow-sm group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <p className="text-gray-900 text-sm font-bold uppercase tracking-tight">{o.product || "Unknown Product"}</p>
                          {o.source === "member-cart" && (
                            <span className="bg-blue-50 text-blue-600 text-[8px] font-bold px-2 py-1 rounded-full uppercase tracking-widest border border-blue-100">
                              Cart Request
                            </span>
                          )}
                        </div>
                        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{o.buyer}</p>
                        {Array.isArray(o.products) && o.products.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {o.products.map((item: any, index: number) => (
                              <div key={`${o.id}-${item.productId || index}`} className="flex items-center justify-between gap-4 rounded-xl bg-white border border-gray-100 px-3 py-2">
                                <div className="min-w-0">
                                  <p className="text-gray-900 text-xs font-bold truncate">{item.name}</p>
                                  <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">{item.category || "General"}</p>
                                </div>
                                <div className="text-right shrink-0">
                                  <p className="text-gray-900 text-xs font-bold">x{item.quantity || 1}</p>
                                  <p className="text-blue-600 text-[10px] font-bold">{item.price || ""}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-gray-900 text-sm font-bold mb-1">{o.amount}</p>
                      <span className={`text-[9px] font-bold px-3 py-1 rounded-full uppercase tracking-widest border ${statusColor[o.status] || "text-gray-400 border-gray-100 bg-gray-50"}`}>
                        {o.status}
                      </span>
                      {o.status === "pending" && (
                        <div className="mt-3 flex flex-col gap-2">
                          <button
                            onClick={() => updateOrderStatus(o.id, "processing")}
                            className="px-3 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-blue-700 transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => updateOrderStatus(o.id, "cancelled")}
                            className="px-3 py-2 bg-red-50 text-red-500 border border-red-100 rounded-xl text-[10px] font-bold uppercase tracking-widest hover:bg-red-100 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-8 border border-white shadow-[0_8px_32px_0_rgba(31,38,135,0.05)]">
            <h3 className="font-heading text-lg text-gray-900 tracking-tight mb-6 uppercase">Product Inventory</h3>
            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {products.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
                  <Package className="w-12 h-12 mb-3 opacity-20" />
                  <p className="text-xs uppercase tracking-widest font-bold">No Products Launched</p>
                </div>
              ) : (
                products.map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
                    <div className="flex items-center gap-3">
                      {p.image ? (
                        <img src={p.image} className="w-12 h-12 rounded-xl object-cover" />
                      ) : (
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-blue-600 font-bold"><Package className="w-5 h-5" /></div>
                      )}
                      <div>
                        <p className="text-gray-900 text-xs font-bold uppercase tracking-tight">{p.name}</p>
                        <p className="text-blue-600 text-[10px] font-bold">{p.price}</p>
                      </div>
                    </div>
                    <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors"><Info className="w-4 h-4" /></button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Alerts */}
        <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] p-8 border border-white shadow-[0_8px_32px_0_rgba(31,38,135,0.05)]">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-heading text-lg text-gray-900 tracking-tight uppercase leading-none">Intelligence Alerts</h3>
              <p className="text-amber-500/70 text-[10px] font-bold uppercase tracking-widest mt-1">Stock Criticality Matrix</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: "Creatine 1kg — Unflavored", stock: 3, status: "critical" },
              { name: "Mass Gainer 5kg — Chocolate", stock: 2, status: "critical" },
              { name: "Fat Burner 60 caps", stock: 4, status: "low" },
            ].map((item) => (
              <div key={item.name} className="bg-[#F8FAFC] border border-gray-100 rounded-3xl p-5 flex items-center justify-between group hover:bg-white hover:shadow-md transition-all">
                <div>
                  <span className="text-gray-900 text-[11px] font-bold uppercase tracking-tight">{item.name}</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${item.status === 'critical' ? 'bg-red-500' : 'bg-amber-500'}`} />
                    <span className="text-gray-400 text-[9px] font-bold uppercase tracking-[0.15em]">{item.status}</span>
                  </div>
                </div>
                <div className="text-center">
                  <span className="text-gray-900 font-heading text-2xl leading-none">{item.stock}</span>
                  <p className="text-gray-400 text-[8px] font-bold uppercase tracking-widest mt-0.5">Left</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-5">
          <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={() => setIsProductModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-[3rem] p-8 shadow-2xl animate-scale-in">
            <header className="mb-8 flex items-center justify-between">
              <div>
                <p className="text-blue-600 font-bold text-[10px] uppercase tracking-widest mb-1">New Inventory</p>
                <h2 className="font-heading text-3xl text-gray-900 tracking-tight">LAUNCH PRODUCT</h2>
              </div>
              <button onClick={() => setIsProductModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors"><XCircle className="w-6 h-6 text-gray-400" /></button>
            </header>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Product Name</label>
                <input 
                  type="text" 
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  placeholder="e.g. Whey Protein Isolate"
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Price (e.g. ₹1,499)</label>
                <input 
                  type="text" 
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  placeholder="₹0.00"
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Description</label>
                <textarea 
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  placeholder="Tell the athletes about this product..."
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 transition-all h-24 resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Image URL (Optional)</label>
                <input 
                  type="text" 
                  value={newProduct.image}
                  onChange={(e) => setNewProduct({...newProduct, image: e.target.value})}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-gray-50 border-none rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>

              <button 
                onClick={handleAddProduct}
                className="w-full py-5 bg-blue-600 text-white rounded-[2rem] font-heading text-lg tracking-widest hover:bg-blue-700 shadow-xl shadow-blue-600/20 active:scale-95 transition-all mt-4 flex items-center justify-center gap-2"
              >
                <Tag className="w-5 h-5" /> BROADCAST PRODUCT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
