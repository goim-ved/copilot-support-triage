import React from 'react';
import { PriorityBadge, SentimentBadge, CategoryBadge, StatusBadge } from './NeomorphicBadge';
import { Clock, MessageSquare } from 'lucide-react';

export const TicketCard = ({ ticket, isSelected, onSelect }) => {
  const messageCount = ticket.messages ? ticket.messages.length : 0;
  const formattedTime = new Date(ticket.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div
      onClick={() => onSelect(ticket)}
      className={`p-4 rounded-xl cursor-pointer transition-all duration-200 bg-white border ${
        isSelected
          ? 'border-[#0f6cbd] shadow-md ring-1 ring-[#0f6cbd]/30 border-l-4 border-l-[#0f6cbd]'
          : 'border-slate-200/90 hover:border-slate-300 hover:shadow-md'
      }`}
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-[#0f6cbd] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
            {ticket.ticketNumber}
          </span>
          <CategoryBadge category={ticket.category} />
        </div>
        <StatusBadge status={ticket.status} />
      </div>

      <h3 className="font-bold text-slate-900 line-clamp-1 mb-1.5 text-sm">
        {ticket.title}
      </h3>

      <p className="text-xs text-slate-600 line-clamp-2 mb-3 leading-relaxed">
        {ticket.rawQuery}
      </p>

      {/* Metadata Pill Footer */}
      <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
        <div className="flex items-center gap-1.5">
          <PriorityBadge priority={ticket.priority} />
          <SentimentBadge sentiment={ticket.sentiment} />
        </div>

        <div className="flex items-center gap-3 text-[11px] text-slate-500 font-medium">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {formattedTime}
          </span>
          <span className="flex items-center gap-1 font-semibold text-slate-700">
            <MessageSquare className="w-3.5 h-3.5 text-[#0f6cbd]" />
            {messageCount}
          </span>
        </div>
      </div>
    </div>
  );
};
