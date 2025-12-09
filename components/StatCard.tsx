import React from 'react';

interface StatCardProps {
  title: string;
  value: string;
  unit?: string;
  icon: React.ReactNode;
  trend?: string;
  colorClass?: string;
  iconBg?: string;
}

export const StatCard: React.FC<StatCardProps> = ({ 
    title, 
    value, 
    unit,
    icon, 
    trend, 
    colorClass = "bg-white",
    iconBg = "bg-primary-50 text-primary-600"
}) => {
  return (
    <div className={`${colorClass} p-6 rounded-2xl shadow-soft hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 group`}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-bold text-gray-500 mb-2 group-hover:text-primary-600 transition-colors">{title}</p>
          <div className="flex items-baseline gap-1">
            <h3 className="text-2xl font-black text-gray-800 tracking-tight">{value}</h3>
            {unit && <span className="text-xs text-gray-400 font-bold">{unit}</span>}
          </div>
        </div>
        <div className={`p-3 rounded-xl transition-transform duration-300 group-hover:scale-110 ${iconBg}`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-4 text-xs flex items-center bg-gray-50 w-fit px-2 py-1 rounded-lg">
          <span className="font-bold text-emerald-600 ml-1">{trend}</span>
          <span className="text-gray-400">نسبت به دوره قبل</span>
        </div>
      )}
    </div>
  );
};