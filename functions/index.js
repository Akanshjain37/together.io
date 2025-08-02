import { onRequest } from 'firebase-functions/v2/https';
import fetch from 'node-fetch';
import Anthropic from '@anthropic-ai/sdk';

export const agentCall = onRequest({
  secrets: ["ANTHROPIC_API_KEY_SECRET", "ELEVENLABS_API_KEY_SECRET", "ELEVENLABS_VOICE_ID_SECRET"],
}, async (req, res) => {
  console.log('=== FUNCTION CALLED ===');
  console.log('Method:', req.method);
  console.log('URL:', req.url);
  
  // Set CORS headers
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests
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
    
    // Firebase Functions v2 wraps data in a 'data' property
    const requestData = req.body.data || req.body;
    const { transcript } = requestData;

    if (!transcript) {
      console.log('No transcript provided in request body');
      res.status(400).send('No transcript provided');
      return;
    }

    console.log('Processing transcript:', transcript);

    // Get secrets from environment
    const anthropicKey = process.env.ANTHROPIC_API_KEY_SECRET;
    const elevenKey = process.env.ELEVENLABS_API_KEY_SECRET;
    const voiceId = process.env.ELEVENLABS_VOICE_ID_SECRET || '21m00Tcm4TlvDq8ikWAM';

    console.log('API keys available:', {
      anthropic: !!anthropicKey,
      elevenlabs: !!elevenKey,
      voiceId
    });

    if (!anthropicKey || !elevenKey) {
      throw new Error('API keys not configured');
    }

    const anthropic = new Anthropic({ apiKey: anthropicKey });

    // Try preferred Claude models with fallback
    const tryModels = ['claude-3-5-haiku-latest', 'claude-sonnet-4-20250514'];
    let claudeResponse;
    let usedModel;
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
        usedModel = model;
        console.log(`Successfully got response from model: ${model}`);
        break;
      } catch (e) {
        console.warn(`Model ${model} failed:`, e?.error || e);
        if (e?.error?.error?.type === 'not_found_error' || e?.status === 404) {
          console.log(`Model not found, trying next fallback.`);
          continue;
        }
        throw e;
      }
    }
    if (!claudeResponse) {
      throw new Error('Failed to get response from Claude (all model attempts failed)');
    }

    console.log('Raw Claude response:', claudeResponse);

    // Extract text from response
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

    // Convert Claude's response to speech using ElevenLabs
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

    console.log('Sending response with audio length:', audioBase64.length, 'usedClaudeModel:', usedModel);

    res.json({
      data: {
        transcript,
        claudeResponse: claudeText,
        usedClaudeModel: usedModel,
        audio: `data:audio/mpeg;base64,${audioBase64}`,
      },
    });
  } catch (err) {
    console.error('Function error:', err);
    res.status(500).send(err.message || 'Internal error');
  }
});
