import React, { useState, useEffect } from 'react';
import { Sparkles, RefreshCw, Send, CheckCircle2, Code2, HeartHandshake, Wrench, FileText, Building2, Flame } from 'lucide-react';
import { SentimentBadge } from './NeomorphicBadge';
import { aiService } from '../services/api';

export const AiCopilotDrawer = ({ ticket, onSendResponse, isSending }) => {
  const [draftText, setDraftText] = useState(ticket?.latestAiDraft || '');
  const [selectedTone, setSelectedTone] = useState('EMPATHETIC');
  const [isRefining, setIsRefining] = useState(false);
  const [showJsonPrompt, setShowJsonPrompt] = useState(false);

  useEffect(() => {
    if (ticket?.latestAiDraft) {
      setDraftText(ticket.latestAiDraft);
    }
  }, [ticket]);

  const handleToneChange = async (tone) => {
    setSelectedTone(tone);
    setIsRefining(true);
    try {
      const res = await aiService.refineDraft(draftText, tone);
      if (res?.refinedDraft) {
        setDraftText(res.refinedDraft);
      }
    } catch (err) {
      console.error('Failed to refine draft tone', err);
    } finally {
      setIsRefining(false);
    }
  };

  if (!ticket) return null;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-5">
      
      {/* Copilot Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0f6cbd] text-white flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
              Copilot Triage Insights
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">Few-Shot Prompt Engineering Active</p>
          </div>
        </div>

        <button
          onClick={() => setShowJsonPrompt(!showJsonPrompt)}
          className="ms-button-secondary py-1 px-2.5 text-xs text-[#0f6cbd] flex items-center gap-1.5"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{showJsonPrompt ? 'Hide Schema' : 'Inspect JSON'}</span>
        </button>
      </div>

      {/* JSON Schema Inspector */}
      {showJsonPrompt && (
        <div className="p-3 rounded-lg bg-slate-900 text-slate-200 text-xs font-mono space-y-1.5">
          <div className="flex justify-between items-center text-[10px] text-sky-400 font-bold uppercase tracking-wider">
            <span>Structured Prompt Payload</span>
            <span>JSON Output</span>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap text-[11px] leading-relaxed text-emerald-400 max-h-48 scrollbar-thin">
            {JSON.stringify(
              {
                priority: ticket.priority,
                sentiment: ticket.sentiment,
                category: ticket.category,
                urgency_score: ticket.urgencyScore,
                key_pain_points: ticket.painPoints || [],
                resolution_draft: draftText.substring(0, 80) + "..."
              },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {/* Urgency & Sentiment Section */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* Urgency Rating Box */}
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
          <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider flex items-center gap-1">
            <Flame className="w-3 h-3 text-rose-500" />
            Urgency Rating
          </span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-extrabold text-[#0f6cbd]">
              {ticket.urgencyScore || 5}<span className="text-xs text-slate-400 font-normal">/10</span>
            </span>
            <div className="flex-1 bg-slate-200 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-500 to-rose-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${((ticket.urgencyScore || 5) / 10) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Sentiment Analysis Box */}
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1 flex flex-col justify-center">
          <span className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">
            Sentiment Analysis
          </span>
          <div>
            <SentimentBadge sentiment={ticket.sentiment} />
          </div>
        </div>
      </div>

      {/* Pain Points Auto-Tags */}
      {ticket.painPoints && ticket.painPoints.length > 0 && (
        <div className="space-y-2">
          <span className="text-xs font-bold text-slate-800">
            Extracted Pain Points (AI Auto-Tag):
          </span>
          <ul className="space-y-1.5">
            {ticket.painPoints.map((pt, idx) => (
              <li key={idx} className="text-xs text-slate-700 flex items-start gap-2 bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#0f6cbd] shrink-0 mt-0.5" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Resolution Draft Generator */}
      <div className="space-y-3 pt-3 border-t border-slate-100">
        
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#0f6cbd]" />
            Contextual Resolution Draft
          </span>
        </div>

        {/* Tone Selector Buttons */}
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'EMPATHETIC', label: 'Empathetic', icon: HeartHandshake },
            { id: 'TECHNICAL', label: 'Technical', icon: Wrench },
            { id: 'CONCISE', label: 'Concise', icon: FileText },
            { id: 'FORMAL', label: 'Formal', icon: Building2 },
          ].map((t) => {
            const Icon = t.icon;
            const isToneActive = selectedTone === t.id;
            return (
              <button
                key={t.id}
                onClick={() => handleToneChange(t.id)}
                disabled={isRefining}
                className={`py-1.5 px-2 rounded-md text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                  isToneActive
                    ? 'bg-[#0f6cbd] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Editable Draft Text Area */}
        <div className="relative">
          <textarea
            rows={6}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            disabled={isRefining}
            className="ms-input w-full text-xs leading-relaxed resize-none p-3 font-sans"
            placeholder="Copilot generating draft..."
          />
          {isRefining && (
            <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex items-center justify-center rounded-lg">
              <div className="flex items-center gap-2 text-[#0f6cbd] font-bold text-xs">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Refining Tone...</span>
              </div>
            </div>
          )}
        </div>

        {/* Send Action Button */}
        <button
          onClick={() => onSendResponse(draftText)}
          disabled={isSending || !draftText.trim()}
          className="ms-button-primary w-full py-2.5 text-xs font-bold shadow-sm"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{isSending ? 'Sending Response...' : 'Send AI Response to Thread'}</span>
        </button>
      </div>
    </div>
  );
};
