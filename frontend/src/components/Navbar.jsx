import React from 'react';
import { Sparkles, Plus, Zap, ShieldCheck } from 'lucide-react';

export const Navbar = ({ onOpenSimulator, activeTicketsCount }) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between">
        
        {/* Microsoft Copilot Brand & Header */}
        <div className="flex items-center gap-3">
          {/* Microsoft 4-Square Logo Icon */}
          <div className="w-8 h-8 grid grid-cols-2 gap-0.5 p-1 bg-white rounded-lg border border-slate-200 shadow-sm shrink-0">
            <div className="bg-[#f25022] rounded-sm"></div>
            <div className="bg-[#7fba00] rounded-sm"></div>
            <div className="bg-[#00a4ef] rounded-sm"></div>
            <div className="bg-[#ffb900] rounded-sm"></div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                Microsoft <span className="text-[#0f6cbd]">Copilot Support Triage</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-[#0f6cbd] rounded border border-blue-200">
                Enterprise v2.4
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Intelligent Ticket Triaging & Real-Time Resolution Workspace
            </p>
          </div>
        </div>

        {/* Action Controls & AI Metrics */}
        <div className="flex items-center gap-4">
          
          {/* AI Metrics Badge */}
          <div className="hidden md:flex items-center gap-4 px-3.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700">
            <div className="flex items-center gap-1.5 text-[#0f6cbd]">
              <Zap className="w-3.5 h-3.5" />
              <span>Triage Speed: <strong>&lt; 0.42s</strong></span>
            </div>
            <div className="w-px h-3.5 bg-slate-300"></div>
            <div className="flex items-center gap-1.5 text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>JSON Schema: <strong>Strict 100%</strong></span>
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            onClick={onOpenSimulator}
            className="ms-button-primary shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Simulate Ticket</span>
          </button>
        </div>
      </div>
    </header>
  );
};
