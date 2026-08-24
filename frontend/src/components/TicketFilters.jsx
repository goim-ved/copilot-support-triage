import React from 'react';
import { Search, Filter, RefreshCw } from 'lucide-react';

export const TicketFilters = ({ filters, setFilters, onRefresh, totalCount }) => {
  const statusOptions = ['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3.5 mb-6">
      
      {/* Top Search Bar & Counter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Search Field */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search tickets by ID, title, or customer query..."
            value={filters.search || ''}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            className="ms-input pl-9 w-full text-xs"
          />
        </div>

        <div className="flex items-center gap-3 justify-between md:justify-end">
          <span className="text-xs font-semibold text-slate-500">
            {totalCount} Ticket{totalCount !== 1 ? 's' : ''}
          </span>
          <button
            onClick={onRefresh}
            className="ms-button-secondary p-2 text-slate-600 hover:text-[#0f6cbd]"
            title="Refresh List"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filter Options */}
      <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Filter className="w-3.5 h-3.5" />
          <span>Status:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {statusOptions.map((st) => {
            const isActive = (filters.status || 'ALL') === st;
            return (
              <button
                key={st}
                onClick={() => setFilters({ ...filters, status: st === 'ALL' ? '' : st })}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  isActive
                    ? 'bg-[#0f6cbd] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
