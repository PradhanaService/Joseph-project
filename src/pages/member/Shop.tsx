import { ShoppingBag, Star, Zap, ShoppingCart, Filter, Search } from "lucide-react";

const products = [
  { name: "Whey Protein 2kg", brand: "MuscleTech", price: 1499, category: "Protein", rating: 4.5, image: "https://images.unsplash.com/photo-1593095191071-82b0fdd87378?q=80&w=300&auto=format&fit=crop" },
  { name: "Creatine Monohydrate", brand: "IronFuel", price: 599, category: "Creatine", rating: 4.8, image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=300&auto=format&fit=crop" },
  { name: "Pre-Workout Powder", brand: "ProFit", price: 899, category: "Pre-Workout", rating: 4.3, image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?q=80&w=300&auto=format&fit=crop" },
  { name: "BCAA 250g", brand: "MuscleTech", price: 749, category: "BCAA", rating: 4.2, image: "https://images.unsplash.com/photo-1517438476312-10d79c67750d?q=80&w=300&auto=format&fit=crop" },
  { name: "Mass Gainer 5kg", brand: "IronFuel", price: 2499, category: "Mass Gainer", rating: 4.0, image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=300&auto=format&fit=crop" },
  { name: "Fat Burner 60 Caps", brand: "ProFit", price: 999, category: "Fat Burner", rating: 4.1, image: "https://images.unsplash.com/photo-1544033527-b192daee1f5b?q=80&w=300&auto=format&fit=crop" },
];

const categories = ["All", "Protein", "Creatine", "Pre-Workout", "BCAA", "Mass Gainer", "Fat Burner"];

export default function Shop() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-32 font-body">
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-[45%] h-[45%] bg-blue-100/40 rounded-full blur-[120px]" />
        <div className="absolute bottom-[10%] left-[-5%] w-[35%] h-[35%] bg-indigo-100/30 rounded-full blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="px-5 pt-12 pb-6 flex items-center justify-between">
          <div>
            <p className="text-blue-600 font-bold text-[10px] uppercase tracking-[0.25em] mb-1">Elite Gear</p>
            <h1 className="font-heading text-4xl text-gray-900 tracking-tight flex items-center gap-3">
              SHOP
              <ShoppingCart className="w-6 h-6 text-blue-500/30" />
            </h1>
          </div>
          <button className="relative p-3 bg-white/80 backdrop-blur-xl border border-white/50 rounded-2xl shadow-lg shadow-blue-500/5 group hover:scale-110 transition-all">
            <ShoppingBag className="w-6 h-6 text-gray-600 group-hover:text-blue-600 transition-colors" />
            <span className="absolute top-0 right-0 w-5 h-5 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white shadow-lg shadow-blue-600/20">2</span>
          </button>
        </header>

        {/* Categories Scroller */}
        <div className="px-5 mb-8 flex gap-3 overflow-x-auto scrollbar-hide py-2">
          {categories.map((c, i) => (
            <button key={c} className={`flex-shrink-0 text-[10px] font-bold uppercase tracking-wider px-5 py-2.5 rounded-2xl border transition-all ${
              i === 0 
                ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-600/20 scale-105" 
                : "bg-white/60 backdrop-blur-md border-white/50 text-gray-500 hover:border-blue-200 hover:bg-white/80"
            }`}>
              {c}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="px-5 grid grid-cols-2 gap-5">
          {products.map((p) => (
            <div key={p.name} className="group bg-white/60 backdrop-blur-xl border border-white/50 rounded-[2.5rem] overflow-hidden shadow-[0_8px_32px_0_rgba(31,38,135,0.05)] hover:scale-[1.03] hover:shadow-xl transition-all duration-300 relative">
              <div className="relative h-36 overflow-hidden">
                <img src={p.image} alt={p.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="absolute top-3 right-3">
                  <div className="bg-white/90 backdrop-blur-md px-2 py-1 rounded-xl flex items-center gap-1 shadow-lg">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="text-[10px] font-bold text-gray-900">{p.rating}</span>
                  </div>
                </div>
              </div>
              
              <div className="p-4">
                <p className="text-blue-600/70 text-[9px] font-bold uppercase tracking-widest mb-1">{p.brand}</p>
                <h3 className="text-gray-900 text-xs font-bold leading-tight mb-2 h-8 line-clamp-2">{p.name}</h3>
                
                <div className="flex items-center justify-between gap-2 mt-auto">
                  <p className="font-heading text-gray-900 text-lg leading-none">₹{p.price}</p>
                  <button className="bg-blue-600 text-white p-2.5 rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20 active:scale-90">
                    <Zap className="w-4 h-4 fill-current" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search Suggestion (Visual Only) */}
        <div className="px-5 mt-10">
          <div className="bg-gradient-to-br from-indigo-500 to-blue-700 rounded-[2.5rem] p-6 text-white relative overflow-hidden shadow-xl shadow-blue-600/20">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Search className="w-24 h-24" />
            </div>
            <div className="relative z-10">
              <h3 className="font-heading text-xl mb-1 tracking-tight">Need help finding supplements?</h3>
              <p className="text-blue-100 text-[10px] font-medium uppercase tracking-widest mb-4">Our AI coach is ready to help</p>
              <button className="bg-white text-blue-600 px-5 py-2 rounded-2xl font-bold text-xs hover:bg-blue-50 transition-colors">
                Chat with Coach
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
