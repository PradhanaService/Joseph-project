import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: string;
}

export const StatCard = ({ title, value, icon, trend }: StatCardProps) => (
  <div className="bg-[#FFFFFF] border border-[#2563EB]/40 rounded-xl p-5 flex items-center gap-4 shadow-xl hover:border-[#2563EB] transition-all duration-300 group">
    <div className="text-[#2563EB] p-3 rounded-lg bg-[#2563EB]/10 group-hover:bg-[#2563EB]/20 transition-all">
      {icon}
    </div>
    <div>
      <p className="text-xs uppercase tracking-widest text-gray-500">{title}</p>
      <p className="text-3xl font-heading text-gray-900 mt-0.5">{value}</p>
      {trend && <p className="text-xs text-[#FFC107] mt-1">{trend}</p>}
    </div>
  </div>
);
