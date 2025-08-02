import { onRequest } from 'firebase-functions/v2/https';
import pkg from 'firebase-functions';
const { functions } = pkg;
import fetch from 'node-fetch';
import Anthropic from '@anthropic-ai/sdk';

export const voiceAgent = onRequest({
  secrets: ["CLAUDE_SECRET", "ELEVEN_SECRET", "ELEVEN_VOICE_SECRET"],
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
    const { transcript } = requestData;
    if (!transcript) {
      console.log('No transcript provided in request body');
      res.status(400).send('No transcript provided');
      return;
    }
    console.log('Processing transcript:', transcript);

    // Resolve keys: secret injections first, then local env fallbacks, then functions.config()
    let anthropicKey = process.env.CLAUDE_SECRET || process.env.LOCAL_CLAUDE_API_KEY;
    let elevenKey = process.env.ELEVEN_SECRET || process.env.LOCAL_ELEVEN_API_KEY;
    let voiceId = process.env.ELEVEN_VOICE_SECRET || process.env.LOCAL_ELEVEN_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';

    if (!anthropicKey || !elevenKey) {
      console.log('Secrets not fully available, falling back to functions.config()');
      const config = functions.config();
      anthropicKey = anthropicKey || config?.anthropic?.api_key;
      elevenKey = elevenKey || config?.elevenlabs?.api_key;
      voiceId = voiceId || config?.elevenlabs?.voice_id || '21m00Tcm4TlvDq8ikWAM';
    }

    console.log('API keys available:', {
      anthropic: !!anthropicKey,
      elevenlabs: !!elevenKey,
      voiceId
    });
    if (!anthropicKey || !elevenKey) {
      throw new Error('API keys not configured');
    }

    const anthropic = new Anthropic({ apiKey: anthropicKey });

    // Try Claude models with fallback
    const tryModels = ['claude-3-5-haiku-latest', 'claude-sonnet-4-20250514'];
    let claudeResponse;
    let usedClaudeModel;
    for (const model of tryModels) {
      try {
        console.log(`Attempting Claude model: ${model}`);
        claudeResponse = await anthropic.messages.create({
          model,
          max_tokens: 1000,
          system: 'You are a helpful AI assistant. Respond naturally and conversationally. Keep responses concise and friendly.',
          messages: [
            {
              role: 'user',
              content: [{ type: 'text', text: transcript }],
            },
          ],
        });
        usedClaudeModel = model;
        console.log(`Claude response received from model: ${model}`);
        break;
      } catch (e) {
        console.warn(`Model ${model} failed:`, e?.error || e);
        if (e?.error?.error?.type === 'not_found_error' || e?.status === 404) {
          console.log(`Model ${model} not found, trying next fallback.`);
          continue;
        }
        throw e;
      }
    }
    if (!claudeResponse) {
      throw new Error('Failed to get response from Claude (all model attempts failed)');
    }
    console.log('Raw Claude response:', claudeResponse);

    // Extract text
    let claudeText = '';
    if (Array.isArray(claudeResponse.content)) {
      for (const block of claudeResponse.content) {
        if (block?.type === 'text' && typeof block.text === 'string') {
          claudeText += block.text;
        }
      }
      claudeText = claudeText.trim();
    } else if (typeof claudeResponse.content === 'string') {
      claudeText = claudeResponse.content;
    }
    console.log('Final extracted Claude text:', claudeText);

    // ElevenLabs TTS
    console.log('Sending TTS request to ElevenLabs');
    const ttsResp = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': elevenKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({ text: claudeText, model_id: 'eleven_monolingual_v1' }),
      }
    );
    if (!ttsResp.ok) {
      const errText = await ttsResp.text();
      console.error('ElevenLabs error response:', errText);
      throw new Error(`ElevenLabs error: ${errText}`);
    }
    const audio = await ttsResp.arrayBuffer();
    const audioBase64 = Buffer.from(audio).toString('base64');

    console.log('Sending response with audio length:', audioBase64.length, 'usedClaudeModel:', usedClaudeModel);

    res.json({
      data: {
        transcript,
        claudeResponse: claudeText,
        usedClaudeModel,
        audio: `data:audio/mpeg;base64,${audioBase64}`,
      },
    });
  } catch (err) {
    console.error('Function error:', err);
    res.status(500).send(err.message || 'Internal error');
  }
});
