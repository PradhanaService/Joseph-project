import { Users, Activity, Target, AlertTriangle } from "lucide-react";
import { StatCard } from "../../components/StatCard";
import { ChartPlaceholder } from "../../components/ChartPlaceholder";
import {
  BarChart, Bar, LineChart, Line,
  Tooltip, ResponsiveContainer, XAxis, YAxis, CartesianGrid,
} from "recharts";

const consistencyData = [
  { week: "W1", completed: 4 }, { week: "W2", completed: 5 },
  { week: "W3", completed: 3 }, { week: "W4", completed: 6 },
];

const MY_MEMBERS = [
  { name: "Arjun Sharma", lastWorkout: "Today", completion: 90, status: "active" },
  { name: "Priya Nair", lastWorkout: "Yesterday", completion: 75, status: "active" },
  { name: "Karthik Raj", lastWorkout: "3 days ago", completion: 50, status: "expiring" },
  { name: "Meera Das", lastWorkout: "Today", completion: 100, status: "active" },
  { name: "Sundar Vel", lastWorkout: "5 days ago", completion: 30, status: "expired" },
];

export default function CoachDashboard() {
  return (
    <div className="min-h-screen bg-[#F3F4F6] p-6 space-y-6">
      <div>
        <h1 className="font-heading text-4xl text-gray-900 tracking-wider">COACH DASHBOARD</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back, Coach Vikram</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="My Members" value={23} icon={<Users className="w-6 h-6" />} />
        <StatCard title="Active Today" value={12} icon={<Activity className="w-6 h-6" />} />
        <StatCard title="Avg Completion" value="78%" icon={<Target className="w-6 h-6" />} />
        <StatCard title="Membership Alerts" value={3} icon={<AlertTriangle className="w-6 h-6" />} trend="Expiring soon" />
      </div>

      {/* Members List */}
      <div className="bg-[#FFFFFF] border border-[#2563EB]/30 rounded-xl p-5 shadow-xl">
        <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4">My Assigned Members</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 border-b border-[#E5E7EB]">
                <th className="text-left pb-3 font-normal">Member</th>
                <th className="text-left pb-3 font-normal">Last Workout</th>
                <th className="text-left pb-3 font-normal">Week Completion</th>
                <th className="text-left pb-3 font-normal">Status</th>
                <th className="text-left pb-3 font-normal">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#FFFFFF]">
              {MY_MEMBERS.map((m) => (
                <tr key={m.name} className="hover:bg-[#2563EB]/5 transition-colors">
                  <td className="py-3 text-gray-900 font-medium">{m.name}</td>
                  <td className="py-3 text-gray-500">{m.lastWorkout}</td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[#E5E7EB] rounded-full max-w-[80px]">
                        <div className="h-1.5 bg-[#2563EB] rounded-full" style={{ width: `${m.completion}%` }} />
                      </div>
                      <span className="text-gray-600">{m.completion}%</span>
                    </div>
                  </td>
                  <td className="py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${
                      m.status === "active" ? "text-[#2563EB] border-[#2563EB]/40" :
                      m.status === "expiring" ? "text-[#FFC107] border-[#FFC107]/40" :
                      "text-[#FF2D2D] border-[#FF2D2D]/40"
                    }`}>
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <button className="text-xs text-[#2563EB] hover:underline">View Schedule</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartPlaceholder title="Members Workout Consistency (Workouts/Week)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={consistencyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="week" stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <YAxis stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #2563EB", color: "#fff" }} />
              <Bar dataKey="completed" fill="#2563EB" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPlaceholder>

        <ChartPlaceholder title="Avg Fitness Progress">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={[
              { week: "W1", score: 60 }, { week: "W2", score: 65 },
              { week: "W3", score: 70 }, { week: "W4", score: 78 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222" />
              <XAxis dataKey="week" stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <YAxis stroke="#555" tick={{ fill: "#999", fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "#111", border: "1px solid #2563EB", color: "#fff" }} />
              <Line type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={2} dot={{ fill: "#2563EB" }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPlaceholder>
      </div>
    </div>
  );
}
