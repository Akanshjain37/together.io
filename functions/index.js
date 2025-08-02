import { onRequest } from 'firebase-functions/v2/https';
import fetch from 'node-fetch';

export const getSignedUrl = onRequest({
  secrets: ["ELEVEN_SECRET"],
}, async (req, res) => {
  console.log('=== FUNCTION CALLED ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  console.log('Body:', req.body);
  console.log('Query:', req.query);

  // Load .env locally if emulating
  if (process.env.FUNCTIONS_EMULATOR === 'true' || process.env.NODE_ENV !== 'production') {
    try {
      await import('dotenv/config');
    } catch (e) {
      console.warn('Could not load .env:', e);
    }
  }

  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  const { agentId } = req.body || req.query;
  console.log('Agent ID:', agentId);
  
  // Handle httpsCallable data structure
  const requestData = req.body.data || req.body;
  const actualAgentId = agentId || requestData.agentId;
  console.log('Actual Agent ID:', actualAgentId);
  
  if (!actualAgentId) return res.status(400).send("agentId required");

  // Get ElevenLabs API key from secrets or local env
  const elevenKey = process.env.ELEVEN_SECRET || process.env.LOCAL_ELEVEN_API_KEY;
  console.log('ElevenLabs key available:', !!elevenKey);
  
  if (!elevenKey) return res.status(500).send("ElevenLabs API key not configured");

  const resp = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(
      actualAgentId
    )}`,
    {
      method: "GET",
      headers: { "xi-api-key": elevenKey },
    }
  );
  if (!resp.ok) {
    const err = await resp.text();
    console.error('ElevenLabs error:', err);
    return res.status(500).send(`ElevenLabs error: ${err}`);
  }
  const { signed_url } = await resp.json();
  if (!signed_url) return res.status(500).send("no signed_url in response");

  console.log('Successfully got signed URL');
  res.json({ data: { signedUrl: signed_url } });
});
