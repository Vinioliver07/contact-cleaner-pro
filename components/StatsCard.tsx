
import React from 'react';

interface StatsCardProps {
  label: string;
  value: number;
  color: 'blue' | 'red' | 'green';
  icon: React.ReactNode;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, color, icon }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-700 border-blue-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100'
  };

  return (
    <div className={`p-6 rounded-2xl border ${colorClasses[color]} flex items-center gap-4 transition-all hover:shadow-md`}>
      <div className="p-3 rounded-xl bg-white/50">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium opacity-80">{label}</p>
        <p className="text-2xl font-bold">{value.toLocaleString()}</p>
      </div>
    </div>
  );
};

export default StatsCard;
