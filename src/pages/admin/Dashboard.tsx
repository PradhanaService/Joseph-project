import { Users, CreditCard, DollarSign, AlertTriangle, TrendingUp, BarChart2, Activity, Calendar } from "lucide-react";
import { StatCard } from "../../components/StatCard";
import { ChartPlaceholder } from "../../components/ChartPlaceholder";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Legend
} from "recharts";

const memberGrowth = [
  { month: "Nov", members: 72 }, { month: "Dec", members: 85 }, { month: "Jan", members: 91 },
  { month: "Feb", members: 98 }, { month: "Mar", members: 108 }, { month: "Apr", members: 124 },
];
const revenue = [
  { month: "Jan", revenue: 3200 }, { month: "Feb", revenue: 2900 }, { month: "Mar", revenue: 3800 },
  { month: "Apr", revenue: 4200 },
];
const membershipStatus = [
  { name: "Active", value: 98 }, { name: "Expired", value: 14 },
  { name: "Paused", value: 7 }, { name: "Pending", value: 5 },
];
const STATUS_COLORS = ["#2563EB", "#FF2D2D", "#FFC107", "#666"];

export default function AdminDashboard() {
  return (
    <div className="min-h-screen bg-[#F3F4F6] p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-4xl text-gray-900 tracking-wider">ADMIN DASHBOARD</h1>
          <p className="text-gray-500 text-sm mt-1">FitZone Gym — Chennai</p>
        </div>
        <div className="w-10 h-10 rounded-full bg-[#2563EB] flex items-center justify-center text-white font-heading text-lg">
          A
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Members" value={124} icon={<Users className="w-6 h-6" />} />
        <StatCard title="Active Memberships" value={98} icon={<CreditCard className="w-6 h-6" />} />
        <StatCard title="Monthly Revenue" value="₹4.2L" icon={<DollarSign className="w-6 h-6" />} trend="+12% vs last month" />
        <StatCard title="Expiring This Week" value={7} icon={<AlertTriangle className="w-6 h-6" />} trend="Action required" />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartPlaceholder title="Member Growth (Last 6 Months)">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={memberGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="month" stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <YAxis stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #2563EB", color: "#fff" }} />
              <Line type="monotone" dataKey="members" stroke="#2563EB" strokeWidth={2} dot={{ fill: "#2563EB" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPlaceholder>

        <ChartPlaceholder title="Monthly Revenue (₹)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={revenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="month" stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <YAxis stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #2563EB", color: "#fff" }} />
              <Bar dataKey="revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPlaceholder>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartPlaceholder title="Membership Status Breakdown">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={membershipStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                {membershipStatus.map((_, i) => (
                  <Cell key={i} fill={STATUS_COLORS[i]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #2563EB", color: "#fff" }} />
              <Legend formatter={(v) => <span className="text-gray-500 text-xs">{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartPlaceholder>

        {/* Recent Members */}
        <div className="bg-[#FFFFFF] border border-[#2563EB]/30 rounded-xl p-5 shadow-xl">
          <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4">Recently Joined Members</h3>
          <div className="space-y-3">
            {["Arjun Sharma", "Priya Nair", "Karthik Raj", "Meera Das", "Sundar Vel"].map((name, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-[#2563EB]/20 flex items-center justify-center text-[#2563EB] font-heading text-sm">
                  {name[0]}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900 text-sm font-medium">{name}</p>
                  <p className="text-gray-500 text-xs">{i + 1} day{i > 0 ? "s" : ""} ago</p>
                </div>
                <span className="text-xs text-[#2563EB] border border-[#2563EB]/40 px-2 py-0.5 rounded-full">Active</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Add Member", icon: <Users className="w-5 h-5" /> },
          { label: "Create Event", icon: <Calendar className="w-5 h-5" /> },
          { label: "Issue Certificate", icon: <Activity className="w-5 h-5" /> },
          { label: "Send Notification", icon: <BarChart2 className="w-5 h-5" /> },
        ].map((a) => (
          <button key={a.label} className="flex items-center gap-2 justify-center bg-[#FFFFFF] border border-[#E5E7EB] hover:border-[#2563EB] text-gray-900 rounded-xl p-4 transition-all duration-200 hover:bg-[#2563EB]/5">
            <span className="text-[#2563EB]">{a.icon}</span>
            <span className="text-sm font-medium">{a.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
