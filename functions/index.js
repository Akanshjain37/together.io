import { onRequest } from 'firebase-functions/v2/https';
import fetch from 'node-fetch';

export const voiceAgent = onRequest({
  secrets: ["ELEVEN_SECRET", "ELEVEN_AGENT_ID"],
}, async (req, res) => {
  console.log('=== FUNCTION CALLED ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);

  // load .env locally if emulating
  if (process.env.FUNCTIONS_EMULATOR === 'true' || process.env.NODE_ENV !== 'production') {
    try {
      await import('dotenv/config');
    } catch (e) {
      console.warn('Could not load .env:', e);
    }
  }

  // CORS
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    console.log('Handling OPTIONS preflight');
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    console.log('Method not allowed:', req.method);
    res.status(405).send('Method Not Allowed');
    return;
  }

  try {
    console.log('Request body:', req.body);
    console.log('Request headers:', req.headers);

    const requestData = req.body.data || req.body;
    const { action } = requestData;

    if (action !== 'get_signed_url') {
      console.log('Invalid action:', action);
      res.status(400).send('Invalid action. Use "get_signed_url"');
      return;
    }

    console.log('Getting signed URL for ElevenLabs agent...');

    // Get ElevenLabs API key and agent ID from secrets or local env
    const elevenKey = process.env.ELEVEN_SECRET || process.env.LOCAL_ELEVEN_API_KEY;
    const agentId = process.env.ELEVEN_AGENT_ID || process.env.LOCAL_ELEVEN_AGENT_ID;

    console.log('API keys available:', {
      elevenlabs: !!elevenKey,
      agentId: !!agentId
    });

    if (!elevenKey || !agentId) {
      throw new Error('ElevenLabs API key or Agent ID not configured');
    }

    // Get signed URL for WebSocket connection
    console.log('Getting signed URL for agent conversation...');
    const signedUrlResp = await fetch(
      `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
      {
        method: 'GET',
        headers: {
          'xi-api-key': elevenKey,
        },
      }
    );

    if (!signedUrlResp.ok) {
      const errorText = await signedUrlResp.text();
      console.error('ElevenLabs signed URL error:', errorText);
      throw new Error(`ElevenLabs signed URL error: ${errorText}`);
    }

    const { signed_url } = await signedUrlResp.json();
    console.log('Got signed URL for WebSocket connection');

    res.json({
      data: {
        signedUrl: signed_url,
      },
    });
  } catch (err) {
    console.error('Function error:', err);
    res.status(500).send(err.message || 'Internal error');
  }
});
