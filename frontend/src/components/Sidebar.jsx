import React from 'react';
import { Inbox, BarChart3, Sparkles } from 'lucide-react';

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'tickets', label: 'Ticket Workspace', icon: Inbox },
    { id: 'analytics', label: 'Triage Insights', icon: BarChart3 },
  ];

  return (
    <aside className="w-60 shrink-0 space-y-6 hidden md:block">
      
      {/* Navigation Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-2 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-150 ${
                isActive
                  ? 'bg-blue-50 text-[#0f6cbd] border-l-4 border-[#0f6cbd]'
                  : 'text-slate-600 hover:text-[#0f6cbd] hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#0f6cbd]' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Microsoft Copilot System Info Box */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-[#0f6cbd] font-bold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>Copilot Engine</span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed font-normal">
          Few-shot system prompts analyze raw queries, auto-tag categories, rate urgency (1-10), and draft contextual replies.
        </p>
        <div className="pt-2 border-t border-slate-100 flex justify-between text-[11px] font-semibold text-slate-500">
          <span>Backend:</span>
          <span className="text-emerald-700">Spring Boot + JPA</span>
        </div>
      </div>
    </aside>
  );
};
