// Vercel Serverless Function for AI Endpoints

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const path = req.url.split("?")[0];

  // POST /api/ai/refine-draft
  if (path.includes("refine-draft")) {
    const { customInstructions, tone } = req.body;
    const baseText = (customInstructions || "").replace(/^(hi|hello)[^\n]*\n*/i, "").trim();

    let prefix = "Hello,\n\n";
    let suffix = "\n\nPlease reply if you have further questions.";

    if (tone === "EMPATHETIC") {
      prefix = "Hi there,\n\nI completely understand how frustrating this situation must be for you, and I want to assure you that resolving this is our top priority.\n\n";
      suffix = "\n\nPlease rest assured we are standing by to assist you every step of the way.";
    } else if (tone === "TECHNICAL") {
      prefix = "Technical Diagnostics Summary:\nStatus: Inquiry Received & Processing\nAction Taken: Escalated to Infrastructure Engineering Team.\n\n";
      suffix = "\n\nStack traces or diagnostic logs can be attached directly to this ticket.";
    } else if (tone === "CONCISE") {
      prefix = "Hello,\n\nWe have received your ticket and initiated action.\n\n";
      suffix = "\n\nWe will update you as soon as further progress occurs.";
    } else if (tone === "FORMAL") {
      prefix = "Dear Customer,\n\nThank you for bringing this matter to the attention of Customer Support.\n\n";
      suffix = "\n\nYours sincerely,\nCustomer Support Operations";
    }

    const refinedDraft = `${prefix}${baseText}${suffix}`;
    return res.status(200).json({ refinedDraft });
  }

  return res.status(200).json({ status: "success" });
}
