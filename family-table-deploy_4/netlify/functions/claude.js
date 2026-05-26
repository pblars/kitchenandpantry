// Netlify Function: secure proxy to the Anthropic Messages API.
//
// The browser app calls /.netlify/functions/claude with the same JSON body
// it would send to Anthropic. This function attaches the secret API key
// (stored as a Netlify environment variable, never shipped to the browser)
// and forwards the request. The key is never exposed to the client.

exports.handler = async (event) => {
  // CORS preflight (same-origin in practice, but harmless to allow)
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: corsHeaders, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: corsHeaders, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const apiKey = process.env.ANTHROPIC_API_KEY || process.env.PROTOTYPE_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Server is missing the API key. Set ANTHROPIC_API_KEY (or PROTOTYPE_API_KEY) in Netlify site settings." }),
    };
  }

  let payload;
  try {
    payload = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers: corsHeaders, body: JSON.stringify({ error: "Invalid JSON body" }) };
  }

  // Basic guardrail: cap max_tokens so a bug can't run up a huge bill.
  if (typeof payload.max_tokens === "number") {
    payload.max_tokens = Math.min(payload.max_tokens, 8192);
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });

    const text = await res.text();
    return {
      statusCode: res.status,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      body: text,
    };
  } catch (e) {
    return {
      statusCode: 502,
      headers: corsHeaders,
      body: JSON.stringify({ error: "Upstream request failed", detail: String(e) }),
    };
  }
};
