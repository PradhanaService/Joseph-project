import type { ReactNode } from "react";

interface ChartPlaceholderProps {
  title: string;
  children: ReactNode;
}

export const ChartPlaceholder = ({ title, children }: ChartPlaceholderProps) => (
  <div className="bg-[#FFFFFF] border border-[#2563EB]/30 rounded-xl p-5 shadow-xl">
    <h3 className="text-xs uppercase tracking-widest text-gray-500 mb-4">{title}</h3>
    <div className="h-48 flex items-center justify-center text-gray-600">
      {children}
    </div>
  </div>
);
