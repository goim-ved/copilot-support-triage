import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { TicketFilters } from './components/TicketFilters';
import { TicketCard } from './components/TicketCard';
import { TicketDetailWorkspace } from './components/TicketDetailWorkspace';
import { NewTicketModal } from './components/NewTicketModal';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { ticketService } from './services/api';

export function App() {
  const [activeTab, setActiveTab] = useState('tickets');
  const [tickets, setTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [filters, setFilters] = useState({ status: '', priority: '', category: '', search: '' });
  const [loading, setLoading] = useState(true);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, [filters]);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const data = await ticketService.getTickets(filters);
      setTickets(data);
      if (data.length > 0 && !selectedTicket) {
        setSelectedTicket(data[0]);
      } else if (selectedTicket) {
        const updatedSelected = data.find(t => t.id === selectedTicket.id);
        if (updatedSelected) setSelectedTicket(updatedSelected);
      }
    } catch (err) {
      console.error('Failed to fetch tickets', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTicketCreated = (newTicket) => {
    setTickets(prev => [newTicket, ...prev]);
    setSelectedTicket(newTicket);
  };

  const handleUpdateTicket = (updatedTicket) => {
    setTickets(prev => prev.map(t => t.id === updatedTicket.id ? updatedTicket : t));
    setSelectedTicket(updatedTicket);
  };

  return (
    <div className="min-h-screen bg-[#f5f7fa] text-slate-800 flex flex-col font-['Plus_Jakarta_Sans',Segoe_UI,sans-serif]">
      
      {/* Top Microsoft Copilot Header */}
      <Navbar
        onOpenSimulator={() => setIsSimulatorOpen(true)}
        activeTicketsCount={tickets.length}
      />

      {/* Main Workspace Container (Full Width) */}
      <div className="flex-1 w-full px-6 py-5 flex gap-6">
        
        {/* Microsoft Dynamics Navigation Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main Workspace Content */}
        <main className="flex-1 min-w-0 space-y-5">
          
          {activeTab === 'analytics' ? (
            <AnalyticsDashboard />
          ) : (
            <div className="space-y-5">
              
              {/* Ticket Search & Status Filters */}
              <TicketFilters
                filters={filters}
                setFilters={setFilters}
                onRefresh={fetchTickets}
                totalCount={tickets.length}
              />

              {/* Master-Detail Split Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Left Ticket Feed Column (4 Cols) */}
                <div className="lg:col-span-4 xl:col-span-4 space-y-3 max-h-[calc(100vh-210px)] overflow-y-auto pr-1">
                  {loading ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
                      <div className="w-7 h-7 border-3 border-[#0f6cbd] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                      <span className="text-xs font-semibold text-slate-500">Loading Tickets...</span>
                    </div>
                  ) : tickets.length === 0 ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
                      <p className="text-xs font-semibold text-slate-500">No tickets found matching criteria.</p>
                    </div>
                  ) : (
                    tickets.map(t => (
                      <TicketCard
                        key={t.id}
                        ticket={t}
                        isSelected={selectedTicket?.id === t.id}
                        onSelect={setSelectedTicket}
                      />
                    ))
                  )}
                </div>

                {/* Right Workspace Column (8 Cols) */}
                <div className="lg:col-span-8 xl:col-span-8">
                  <TicketDetailWorkspace
                    ticket={selectedTicket}
                    onUpdateTicket={handleUpdateTicket}
                  />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Customer Ticket Simulator Modal */}
      <NewTicketModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
        onTicketCreated={handleTicketCreated}
      />
    </div>
  );
}

export default App;
