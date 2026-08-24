import React, { useState } from 'react';
import { X, Sparkles, AlertCircle } from 'lucide-react';
import { ticketService } from '../services/api';

export const NewTicketModal = ({ isOpen, onClose, onTicketCreated }) => {
  const [title, setTitle] = useState('');
  const [rawQuery, setRawQuery] = useState('');
  const [customerName, setCustomerName] = useState('Alex River');
  const [customerEmail, setCustomerEmail] = useState('alex.river@startup.io');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const samplePresets = [
    {
      label: 'Urgent Billing Duplicate',
      title: 'URGENT: $699 duplicate transaction on invoice #INV-7712',
      query: 'I checked my bank account and saw two charges of $699.00 for subscription invoice #INV-7712. I am furious! Please fix this immediately or I will cancel our company subscription.',
    },
    {
      label: 'Tech Database Timeout',
      title: 'Database connection pool maxed out during migration',
      query: 'Our production microservices are returning HTTP 500 error code 5003. HikariCP connection pool exhausted with timeout 30000ms. Need immediate technical support.',
    },
    {
      label: 'Account SSO Lockout',
      title: 'Cannot access workspace via SAML 2.0 SSO',
      query: 'Our identity provider Okta is throwing an authentication error token expired during login loop. None of our 15 team members can log in.',
    },
    {
      label: 'Feature Request',
      title: 'Add webhook audit logs & slack alerts integration',
      query: 'It would be super helpful if our team could configure automatic Slack channel notifications whenever an urgent priority ticket is triaged.',
    },
  ];

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !rawQuery.trim()) return;

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      const newTicket = await ticketService.createTicket({
        title,
        rawQuery,
        customerName,
        customerEmail,
      });

      onTicketCreated(newTicket);
      onClose();
      setTitle('');
      setRawQuery('');
    } catch (err) {
      console.error('Failed to submit ticket', err);
      setErrorMessage(err.response?.data?.message || err.message || 'Failed to connect to backend server. Make sure Spring Boot is running on port 8081.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const applyPreset = (preset) => {
    setTitle(preset.title);
    setRawQuery(preset.query);
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-2xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0f6cbd] text-white flex items-center justify-center shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Simulate Support Inquiry
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Submit a raw inquiry to trigger live AI prompt engineering & triaging
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="ms-button-secondary p-1.5 text-slate-500 hover:text-slate-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error Banner */}
        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Quick Test Presets */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-600">Sample Test Presets:</span>
          <div className="flex flex-wrap gap-2">
            {samplePresets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => applyPreset(p)}
                className="px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-[#0f6cbd] hover:bg-blue-100 border border-blue-200 transition-all"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Customer Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="ms-input w-full text-xs"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Customer Email
              </label>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="ms-input w-full text-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Ticket Title / Subject
            </label>
            <input
              type="text"
              placeholder="e.g. Double charged on monthly invoice #INV-9002"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="ms-input w-full text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Raw Customer Query Text
            </label>
            <textarea
              rows={5}
              placeholder="Paste raw unformatted customer inquiry..."
              value={rawQuery}
              onChange={(e) => setRawQuery(e.target.value)}
              className="ms-input w-full text-xs p-3 resize-none leading-relaxed"
              required
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="ms-button-secondary text-xs font-semibold py-2 px-4"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !title.trim() || !rawQuery.trim()}
              className="ms-button-primary text-xs font-bold py-2 px-5"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isSubmitting ? 'AI Triaging...' : 'Submit & Triage Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
