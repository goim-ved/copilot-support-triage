// Vercel Serverless Function for Tickets API

let tickets = [
  {
    id: 1,
    ticketNumber: "TCK-941278",
    customer: { id: 101, name: "David Miller", email: "david.miller@acme-corp.com", avatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&q=80" },
    assignedAgent: { id: 201, name: "Alex Vance", email: "alex.vance@company.com" },
    title: "CRITICAL: Double charge $499 on monthly Enterprise subscription",
    rawQuery: "I checked my company card statement this morning and noticed invoice #INV-88301 was charged twice for $499.00! I am extremely frustrated. Cancel my account if this is not refunded immediately!",
    status: "OPEN",
    priority: "URGENT",
    category: "BILLING",
    sentiment: "FRUSTRATED",
    urgencyScore: 10,
    painPoints: ["Double charged $499 on invoice #INV-88301", "Demanding immediate refund", "Threatening account cancellation"],
    latestAiDraft: "Hello David, thank you for reaching out. I am deeply sorry for the inconvenience caused by the duplicate $499 charge on invoice #INV-88301. I have escalated this directly to our billing team to process your full refund immediately. You will see the credit back on your statement within 2-3 business days.",
    createdAt: new Date(Date.now() - 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    messages: [
      {
        id: 1,
        ticketId: 1,
        sender: { id: 101, name: "David Miller", email: "david.miller@acme-corp.com" },
        senderType: "CUSTOMER",
        messageBody: "I checked my company card statement this morning and noticed invoice #INV-88301 was charged twice for $499.00! I am extremely frustrated. Cancel my account if this is not refunded immediately!",
        isInternalNote: false,
        createdAt: new Date(Date.now() - 3600000).toISOString()
      }
    ]
  },
  {
    id: 2,
    ticketNumber: "TCK-941266",
    customer: { id: 102, name: "Elena Rostova", email: "elena.rostova@techsolutions.io", avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80" },
    assignedAgent: { id: 201, name: "Alex Vance", email: "alex.vance@company.com" },
    title: "HikariCP ConnectionPoolTimeoutException (error 5003) under load",
    rawQuery: "Our backend cluster started throwing HikariCP ConnectionPoolTimeoutException code 5003 during peak traffic. Database latency spiked to 4500ms and requests are timing out.",
    status: "RESOLVED",
    priority: "HIGH",
    category: "TECHNICAL",
    sentiment: "NEGATIVE",
    urgencyScore: 8,
    painPoints: ["HikariCP ConnectionPoolTimeoutException error code 5003", "Database latency spiked to 4500ms"],
    latestAiDraft: "Hello Elena, thank you for reaching out to technical support. Please increase your HikariCP max-pool-size configuration from 10 to 50 and verify database replica connections in your metrics dashboard.",
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
    messages: [
      {
        id: 2,
        ticketId: 2,
        sender: { id: 102, name: "Elena Rostova", email: "elena.rostova@techsolutions.io" },
        senderType: "CUSTOMER",
        messageBody: "Our backend cluster started throwing HikariCP ConnectionPoolTimeoutException code 5003 during peak traffic. Database latency spiked to 4500ms and requests are timing out.",
        isInternalNote: false,
        createdAt: new Date(Date.now() - 7200000).toISOString()
      }
    ]
  },
  {
    id: 3,
    ticketNumber: "TCK-941250",
    customer: { id: 103, name: "Marcus Brooks", email: "marcus.brooks@enterprise.org", avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80" },
    assignedAgent: { id: 202, name: "Sarah Jenkins", email: "sarah.jenkins@company.com" },
    title: "SAML SSO Authentication Loop & Account Lockout",
    rawQuery: "When logging in via Okta SAML 2.0, our team members get stuck in a redirect loop and receive error 'INVALID_MFA_TOKEN'. 12 engineers are currently unable to access their workspaces.",
    status: "OPEN",
    priority: "HIGH",
    category: "ACCOUNT",
    sentiment: "NEGATIVE",
    urgencyScore: 7,
    painPoints: ["Okta SAML 2.0 redirect loop", "Error INVALID_MFA_TOKEN", "12 engineers blocked from access"],
    latestAiDraft: "Hello Marcus, thank you for contacting enterprise support. I have initiated a secure SAML metadata cache reset for your Okta domain. Please re-authenticate via your corporate SSO portal.",
    createdAt: new Date(Date.now() - 10800000).toISOString(),
    updatedAt: new Date(Date.now() - 10800000).toISOString(),
    messages: [
      {
        id: 3,
        ticketId: 3,
        sender: { id: 103, name: "Marcus Brooks", email: "marcus.brooks@enterprise.org" },
        senderType: "CUSTOMER",
        messageBody: "When logging in via Okta SAML 2.0, our team members get stuck in a redirect loop and receive error 'INVALID_MFA_TOKEN'. 12 engineers are currently unable to access their workspaces.",
        isInternalNote: false,
        createdAt: new Date(Date.now() - 10800000).toISOString()
      }
    ]
  }
];

function triageQueryHeuristic(query) {
  const q = query.toLowerCase();

  let category = "GENERAL";
  if (q.includes("charge") || q.includes("refund") || q.includes("billing") || q.includes("invoice") || q.includes("payment")) category = "BILLING";
  else if (q.includes("error") || q.includes("exception") || q.includes("crash") || q.includes("database") || q.includes("500") || q.includes("timeout")) category = "TECHNICAL";
  else if (q.includes("password") || q.includes("login") || q.includes("sso") || q.includes("saml") || q.includes("account") || q.includes("mfa")) category = "ACCOUNT";
  else if (q.includes("feature") || q.includes("add") || q.includes("request") || q.includes("would be great") || q.includes("qol")) category = "FEATURE_REQUEST";

  let sentiment = "NEUTRAL";
  if (q.includes("furious") || q.includes("unacceptable") || q.includes("cancel") || q.includes("hate")) sentiment = "FRUSTRATED";
  else if (q.includes("broken") || q.includes("failed") || q.includes("not working") || q.includes("issue")) sentiment = "NEGATIVE";
  else if (q.includes("thank") || q.includes("great") || q.includes("love") || q.includes("awesome")) sentiment = "POSITIVE";

  let priority = "LOW";
  if (sentiment === "FRUSTRATED" || q.includes("urgent") || q.includes("critical") || q.includes("down") || q.includes("asap")) priority = "URGENT";
  else if (category === "BILLING" || category === "TECHNICAL" || sentiment === "NEGATIVE") priority = "HIGH";
  else if (category === "ACCOUNT") priority = "MEDIUM";

  let urgencyScore = priority === "URGENT" ? 10 : priority === "HIGH" ? 8 : priority === "MEDIUM" ? 5 : 3;

  const painPoints = [
    `Issue summary: ${query.length > 70 ? query.substring(0, 70) + "..." : query}`,
    `Domain classification: ${category}`,
    `Detected customer emotional tone: ${sentiment}`
  ];

  const resolutionDraft = `Hello, thank you for reaching out to our support team.\n\nWe have received your ticket regarding your ${category.toLowerCase()} inquiry. Our team is actively processing your request and will provide a resolution shortly.\n\nIf you have any further details to add, please reply directly to this thread.`;

  return { category, sentiment, priority, urgencyScore, painPoints, resolutionDraft };
}

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const { id } = req.query;

  // GET /api/tickets or GET /api/tickets?id=1
  if (req.method === "GET") {
    if (id) {
      const ticket = tickets.find(t => t.id === parseInt(id));
      if (!ticket) return res.status(404).json({ error: "Ticket not found" });
      return res.status(200).json(ticket);
    }

    const { status, priority, category, sentiment, search } = req.query;
    let result = [...tickets];

    if (status) result = result.filter(t => t.status === status);
    if (priority) result = result.filter(t => t.priority === priority);
    if (category) result = result.filter(t => t.category === category);
    if (sentiment) result = result.filter(t => t.sentiment === sentiment);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(t => t.title.toLowerCase().includes(s) || t.rawQuery.toLowerCase().includes(s) || t.ticketNumber.toLowerCase().includes(s));
    }

    result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return res.status(200).json(result);
  }

  // POST /api/tickets (Create Ticket)
  if (req.method === "POST") {
    // Check if adding message to ticket
    if (id) {
      const ticket = tickets.find(t => t.id === parseInt(id));
      if (!ticket) return res.status(404).json({ error: "Ticket not found" });

      const { messageBody, senderType, isInternalNote } = req.body;
      const newMsg = {
        id: Date.now(),
        ticketId: ticket.id,
        sender: { id: 201, name: "Support Agent", email: "agent@company.com" },
        senderType: senderType || "AGENT",
        messageBody: messageBody || "",
        isInternalNote: !!isInternalNote,
        createdAt: new Date().toISOString()
      };

      if (!ticket.messages) ticket.messages = [];
      ticket.messages.push(newMsg);
      if (senderType === "AGENT" && ticket.status === "OPEN") {
        ticket.status = "IN_PROGRESS";
      }

      return res.status(201).json(newMsg);
    }

    // Creating new ticket
    const { title, rawQuery, customerName, customerEmail } = req.body;
    if (!title || !rawQuery) {
      return res.status(400).json({ error: "Title and rawQuery are required" });
    }

    const triage = triageQueryHeuristic(rawQuery);
    const newTicket = {
      id: Date.now(),
      ticketNumber: `TCK-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: {
        id: Date.now() + 1,
        name: customerName || "Valued Customer",
        email: customerEmail || "customer@example.com",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80"
      },
      assignedAgent: null,
      title,
      rawQuery,
      status: "OPEN",
      priority: triage.priority,
      category: triage.category,
      sentiment: triage.sentiment,
      urgencyScore: triage.urgencyScore,
      painPoints: triage.painPoints,
      latestAiDraft: triage.resolutionDraft,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: [
        {
          id: Date.now() + 2,
          ticketId: Date.now(),
          sender: { name: customerName || "Valued Customer", email: customerEmail || "customer@example.com" },
          senderType: "CUSTOMER",
          messageBody: rawQuery,
          isInternalNote: false,
          createdAt: new Date().toISOString()
        }
      ]
    };

    tickets.unshift(newTicket);
    return res.status(201).json(newTicket);
  }

  // PATCH /api/tickets?id=1 (Update Status)
  if (req.method === "PATCH") {
    if (!id) return res.status(400).json({ error: "Ticket ID required" });
    const ticket = tickets.find(t => t.id === parseInt(id));
    if (!ticket) return res.status(404).json({ error: "Ticket not found" });

    const { status } = req.body;
    if (status) ticket.status = status;
    ticket.updatedAt = new Date().toISOString();

    return res.status(200).json(ticket);
  }

  return res.status(405).json({ error: "Method Not Allowed" });
}
