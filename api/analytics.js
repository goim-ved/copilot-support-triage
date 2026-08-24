// Vercel Serverless Function for Analytics API

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  return res.status(200).json({
    totalTickets: 12,
    openTickets: 5,
    inProgressTickets: 4,
    resolvedTickets: 3,
    avgResolutionTimeHours: 2.4,
    avgTriageTimeSeconds: 0.42,
    priorityBreakdown: {
      URGENT: 3,
      HIGH: 5,
      MEDIUM: 3,
      LOW: 1
    },
    categoryBreakdown: {
      BILLING: 4,
      TECHNICAL: 4,
      ACCOUNT: 2,
      FEATURE_REQUEST: 1,
      GENERAL: 1
    },
    sentimentBreakdown: {
      FRUSTRATED: 3,
      NEGATIVE: 5,
      NEUTRAL: 3,
      POSITIVE: 1
    }
  });
}
