import React, { useState, useEffect } from 'react';
import { analyticsService } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Zap, Clock, TrendingUp, ShieldCheck, Cpu, AlertTriangle } from 'lucide-react';

export const AnalyticsDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await analyticsService.getOverview();
      setData(res);
    } catch (err) {
      console.error('Failed to load analytics', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#0f6cbd] border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-xs font-bold text-slate-500">Loading PowerBI Analytics Insights...</p>
      </div>
    );
  }

  const priorityData = data?.priorityBreakdown ? Object.keys(data.priorityBreakdown).map(k => ({
    name: k,
    count: data.priorityBreakdown[k]
  })) : [];

  const categoryData = data?.categoryBreakdown ? Object.keys(data.categoryBreakdown).map(k => ({
    name: k.replace('_', ' '),
    count: data.categoryBreakdown[k]
  })) : [];

  const COLORS = ['#c50f1f', '#d97706', '#0f6cbd', '#107c41', '#8b5cf6'];

  return (
    <div className="space-y-5">
      
      {/* PowerBI Top Stat Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Total Tickets</span>
            <TrendingUp className="w-4 h-4 text-[#0f6cbd]" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            {data?.totalTickets || 0}
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold">
            100% AI Triaged
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>AI Triage Speed</span>
            <Zap className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-3xl font-extrabold text-amber-700">
            0.42s
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            Prompt JSON parsing latency
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Avg Resolution</span>
            <Clock className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-700">
            2.4 hrs
          </div>
          <p className="text-[11px] text-emerald-700 font-semibold">
            42% faster with Copilot
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-1">
          <div className="flex items-center justify-between text-slate-500 text-xs font-bold uppercase tracking-wider">
            <span>Tagging Precision</span>
            <ShieldCheck className="w-4 h-4 text-[#0f6cbd]" />
          </div>
          <div className="text-3xl font-extrabold text-[#0f6cbd]">
            99.2%
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            Strict schema validation
          </p>
        </div>
      </div>

      {/* Visual Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Priority Breakdown Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Tickets by Priority Level
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityData}>
                <XAxis dataKey="name" stroke="#616161" fontSize={11} />
                <YAxis stroke="#616161" fontSize={11} />
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e1dfdd', borderRadius: '8px', color: '#242424' }} />
                <Bar dataKey="count" fill="#0f6cbd" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#0f6cbd]" />
            Category Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#ffffff', border: '1px solid #e1dfdd', borderRadius: '8px', color: '#242424' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
