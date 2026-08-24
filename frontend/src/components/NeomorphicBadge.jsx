import React from 'react';

export const PriorityBadge = ({ priority }) => {
  const styles = {
    URGENT: 'bg-red-50 text-red-700 border-red-200 font-bold',
    HIGH: 'bg-amber-50 text-amber-800 border-amber-200 font-semibold',
    MEDIUM: 'bg-blue-50 text-blue-700 border-blue-200 font-medium',
    LOW: 'bg-slate-100 text-slate-600 border-slate-200 font-medium',
  };

  return (
    <span className={`px-2.5 py-0.5 text-xs rounded-md border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${styles[priority] || styles.LOW}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${priority === 'URGENT' ? 'bg-red-600 animate-ping' : priority === 'HIGH' ? 'bg-amber-600' : priority === 'MEDIUM' ? 'bg-blue-600' : 'bg-slate-400'}`}></span>
      {priority}
    </span>
  );
};

export const SentimentBadge = ({ sentiment }) => {
  const config = {
    FRUSTRATED: { label: 'Frustrated', style: 'bg-rose-50 text-rose-700 border-rose-200 font-bold' },
    NEGATIVE: { label: 'Negative', style: 'bg-orange-50 text-orange-700 border-orange-200 font-semibold' },
    NEUTRAL: { label: 'Neutral', style: 'bg-slate-100 text-slate-700 border-slate-200 font-medium' },
    POSITIVE: { label: 'Positive', style: 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold' },
  };

  const current = config[sentiment] || config.NEUTRAL;

  return (
    <span className={`px-2.5 py-0.5 text-xs rounded-md border inline-flex items-center whitespace-nowrap shrink-0 ${current.style}`}>
      {current.label}
    </span>
  );
};

export const CategoryBadge = ({ category }) => {
  return (
    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-sky-50 text-sky-800 border border-sky-200 inline-flex items-center whitespace-nowrap shrink-0">
      {category ? category.replace('_', ' ') : 'GENERAL'}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const styles = {
    OPEN: 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold',
    IN_PROGRESS: 'bg-blue-50 text-blue-700 border-blue-300 font-bold',
    RESOLVED: 'bg-purple-50 text-purple-700 border-purple-300 font-bold',
    CLOSED: 'bg-slate-100 text-slate-600 border-slate-300 font-medium',
  };

  return (
    <span className={`px-2.5 py-0.5 text-[11px] uppercase tracking-wider rounded-md border inline-flex items-center whitespace-nowrap shrink-0 ${styles[status] || styles.OPEN}`}>
      {status ? status.replace('_', ' ') : 'OPEN'}
    </span>
  );
};
