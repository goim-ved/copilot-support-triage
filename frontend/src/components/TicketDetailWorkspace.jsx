import React, { useState } from 'react';
import { PriorityBadge, CategoryBadge } from './NeomorphicBadge';
import { AiCopilotDrawer } from './AiCopilotDrawer';
import { Send, MessageSquare } from 'lucide-react';
import { ticketService } from '../services/api';

export const TicketDetailWorkspace = ({ ticket, onUpdateTicket }) => {
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isSending, setIsSending] = useState(false);

  if (!ticket) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-12 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#0f6cbd] flex items-center justify-center mb-3">
          <MessageSquare className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-800">No Ticket Selected</h3>
        <p className="text-xs text-slate-500 max-w-xs mt-1">Select a ticket from the feed on the left to view the thread and copilot insights.</p>
      </div>
    );
  }

  const handleStatusChange = async (newStatus) => {
    try {
      const updated = await ticketService.updateStatus(ticket.id, newStatus);
      onUpdateTicket(updated);
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const handleSendReply = async (customBody) => {
    const textToSend = customBody || replyText;
    if (!textToSend.trim()) return;

    setIsSending(true);
    try {
      await ticketService.addMessage(ticket.id, {
        messageBody: textToSend,
        senderType: 'AGENT',
        isInternalNote: isInternalNote,
      });

      setReplyText('');
      const freshTicket = await ticketService.getTicketById(ticket.id);
      onUpdateTicket(freshTicket);
    } catch (err) {
      console.error('Failed to add message', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      
      {/* Thread & Workspace (7 Cols) */}
      <div className="xl:col-span-7 space-y-5">
        
        {/* Ticket Header Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
          
          {/* Badge & Status Dropdown Header */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-bold text-[#0f6cbd] bg-blue-50 px-2 py-0.5 rounded border border-blue-200 shrink-0">
                {ticket.ticketNumber}
              </span>
              <CategoryBadge category={ticket.category} />
              <PriorityBadge priority={ticket.priority} />
            </div>

            {/* Status Dropdown Selector */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-xs text-slate-500 font-semibold">Status:</span>
              <select
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="bg-white border border-slate-300 hover:border-slate-400 focus:border-[#0f6cbd] focus:ring-2 focus:ring-[#0f6cbd]/20 rounded-lg text-xs font-bold uppercase cursor-pointer py-1.5 px-3 outline-none text-slate-800 transition-all shadow-xs"
              >
                <option value="OPEN">OPEN</option>
                <option value="IN_PROGRESS">IN PROGRESS</option>
                <option value="RESOLVED">RESOLVED</option>
                <option value="CLOSED">CLOSED</option>
              </select>
            </div>
          </div>

          <h2 className="text-lg font-extrabold text-slate-900 leading-snug break-words">
            {ticket.title}
          </h2>

          {/* Customer Profile Row */}
          <div className="flex items-center gap-3 pt-2.5 border-t border-slate-100">
            <img
              src={ticket.customer?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
              alt="Customer"
              className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
            />
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">
                {ticket.customer?.name || 'Customer'}
              </div>
              <div className="text-[11px] text-slate-500 font-medium truncate">
                {ticket.customer?.email || 'customer@example.com'}
              </div>
            </div>
          </div>
        </div>

        {/* Message Thread History */}
        <div className="space-y-3">
          <div className="text-xs font-extrabold text-slate-500 uppercase tracking-wider px-1">
            Conversation Thread ({ticket.messages ? ticket.messages.length : 0})
          </div>

          <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {ticket.messages && ticket.messages.map((msg) => {
              const isAgent = msg.senderType === 'AGENT';
              const isNote = msg.isInternalNote;

              return (
                <div
                  key={msg.id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    isNote
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : isAgent
                      ? 'bg-blue-50/60 border-blue-200 ml-3 border-l-4 border-l-[#0f6cbd]'
                      : 'bg-white border-slate-200 mr-3'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">
                        {isAgent ? (msg.sender?.name || 'Support Agent') : (ticket.customer?.name || 'Customer')}
                      </span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isNote
                          ? 'bg-amber-600 text-white'
                          : isAgent
                          ? 'bg-[#0f6cbd] text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}>
                        {isNote ? 'INTERNAL NOTE' : isAgent ? 'AGENT' : 'CUSTOMER'}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-400 font-medium">
                      {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap break-words">
                    {msg.messageBody}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Reply Composer Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Compose Agent Response
            </span>

            {/* Internal Note Checkbox */}
            <label className="flex items-center gap-1.5 cursor-pointer text-xs font-bold text-slate-600">
              <input
                type="checkbox"
                checked={isInternalNote}
                onChange={(e) => setIsInternalNote(e.target.checked)}
                className="rounded border-slate-300 text-[#0f6cbd] focus:ring-[#0f6cbd]"
              />
              <span className={isInternalNote ? 'text-amber-700' : ''}>
                Internal Note
              </span>
            </label>
          </div>

          <textarea
            rows={3}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={isInternalNote ? "Write internal note for team..." : "Type response to customer..."}
            className="ms-input w-full text-xs p-3 resize-none"
          />

          <div className="flex justify-end">
            <button
              onClick={() => handleSendReply()}
              disabled={isSending || !replyText.trim()}
              className="ms-button-primary text-xs font-bold py-2 px-4 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSending ? 'Sending...' : 'Send Reply'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: AI Copilot Drawer (5 Cols) */}
      <div className="xl:col-span-5">
        <AiCopilotDrawer
          ticket={ticket}
          onSendResponse={(draft) => handleSendReply(draft)}
          isSending={isSending}
        />
      </div>
    </div>
  );
};
