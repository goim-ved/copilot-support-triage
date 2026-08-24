import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const ticketService = {
  getTickets: async (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.category) params.append('category', filters.category);
    if (filters.sentiment) params.append('sentiment', filters.sentiment);
    if (filters.search) params.append('search', filters.search);

    const response = await api.get(`/tickets?${params.toString()}`);
    return response.data;
  },

  getTicketById: async (id) => {
    const response = await api.get(`/tickets/${id}`);
    return response.data;
  },

  createTicket: async (ticketData) => {
    const response = await api.post('/tickets', ticketData);
    return response.data;
  },

  updateStatus: async (id, status) => {
    const response = await api.patch(`/tickets/${id}/status`, { status });
    return response.data;
  },

  addMessage: async (ticketId, messageData) => {
    const response = await api.post(`/tickets/${ticketId}/messages`, messageData);
    return response.data;
  },
};

export const aiService = {
  triageTicket: async (ticketId) => {
    const response = await api.post(`/ai/triage/${ticketId}`);
    return response.data;
  },

  refineDraft: async (currentDraft, tone) => {
    const response = await api.post('/ai/refine-draft', {
      customInstructions: currentDraft,
      tone: tone,
    });
    return response.data;
  },

  analyzeRawText: async (rawQuery) => {
    const response = await api.post('/ai/analyze-text', { rawQuery });
    return response.data;
  },
};

export const analyticsService = {
  getOverview: async () => {
    const response = await api.get('/analytics/overview');
    return response.data;
  },
};

export const userService = {
  getUsers: async (role) => {
    const params = role ? `?role=${role}` : '';
    const response = await api.get(`/users${params}`);
    return response.data;
  },
};

export default api;
