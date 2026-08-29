import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  subtext?: string;
  colorScheme?: 'blue' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'purple';
  id?: string;
}

const colorMap = {
  blue: {
    bg: 'bg-blue-500/10 text-blue-400',
    iconBg: 'bg-blue-500/10 text-blue-400 border border-blue-500/20',
    border: 'border-blue-500/20',
  },
  indigo: {
    bg: 'bg-indigo-500/10 text-indigo-400',
    iconBg: 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20',
    border: 'border-indigo-500/20',
  },
  emerald: {
    bg: 'bg-emerald-500/10 text-emerald-400',
    iconBg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
    border: 'border-emerald-500/20',
  },
  amber: {
    bg: 'bg-amber-500/10 text-amber-400',
    iconBg: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
    border: 'border-amber-500/20',
  },
  rose: {
    bg: 'bg-rose-500/10 text-rose-400',
    iconBg: 'bg-rose-500/10 text-rose-400 border border-rose-500/20',
    border: 'border-rose-500/20',
  },
  purple: {
    bg: 'bg-purple-500/10 text-purple-400',
    iconBg: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
    border: 'border-purple-500/20',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  change,
  changeType = 'neutral',
  subtext,
  colorScheme = 'emerald',
  id,
}) => {
  const colors = colorMap[colorScheme] || colorMap.emerald;

  return (
    <div
      id={id}
      className="bg-[#18181b] rounded-2xl border border-[#27272a] p-5 shadow-xs transition-all duration-200 hover:border-emerald-500/30 group relative overflow-hidden"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          {title}
        </span>
        <div className={`p-2.5 rounded-xl ${colors.iconBg} shadow-xs`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-3xl font-serif italic text-white tracking-tight font-normal">
          {value}
        </span>
        {change && (
          <span
            className={`text-[11px] font-sans font-semibold px-2 py-0.5 rounded-full ${
              changeType === 'positive'
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : changeType === 'negative'
                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                : 'bg-zinc-800 text-zinc-300 border border-zinc-700'
            }`}
          >
            {change}
          </span>
        )}
      </div>

      {subtext && (
        <p className="mt-1 text-xs text-zinc-400 truncate">
          {subtext}
        </p>
      )}
    </div>
  );
};
