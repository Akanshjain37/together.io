import { https } from 'firebase-functions/v2';
import fetch from 'node-fetch';
import Anthropic from '@anthropic-ai/sdk';

export const agentCall = https.onRequest({
  secrets: ["ANTHROPIC_API_KEY", "ELEVENLABS_API_KEY", "ELEVENLABS_VOICE_ID"],
}, async (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  try {
    const requestData = req.body.data || req.body;
    const { transcript } = requestData;
    if (!transcript) {
      res.status(400).send('No transcript provided');
      return;
    }

    const anthropicKey = process.env.ANTHROPIC_API_KEY;
    const elevenKey = process.env.ELEVENLABS_API_KEY;
    const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';

    if (!anthropicKey || !elevenKey) {
      throw new Error('API keys not configured');
    }

    const anthropic = new Anthropic({ apiKey: anthropicKey });

    // Use the correct model alias; fallback if that fails.
    const tryModels = ['claude-3-5-haiku-latest', 'claude-sonnet-4-20250514'];
    let claudeResponse;
    let usedModel;
    for (const model of tryModels) {
      try {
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
        break;
      } catch (e) {
        // if it's a not-found error for the model, try next; else rethrow
        if (e?.error?.error?.type === 'not_found_error' || e?.status === 404) {
          continue;
        }
        throw e;
      }
    }
    if (!claudeResponse) {
      throw new Error('Failed to get response from Claude (all model attempts failed)');
    }

    // Extract text from response content blocks.
    let claudeText = '';
    if (Array.isArray(claudeResponse.content)) {
      for (const block of claudeResponse.content) {
        if (block.type === 'text' && typeof block.text === 'string') {
          claudeText += block.text;
        }
      }
      claudeText = claudeText.trim();
    } else if (typeof claudeResponse.content === 'string') {
      claudeText = claudeResponse.content;
    }

    // TTS via ElevenLabs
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
      throw new Error(`ElevenLabs error: ${await ttsResp.text()}`);
    }

    const audio = await ttsResp.arrayBuffer();
    const audioBase64 = Buffer.from(audio).toString('base64');

    res.json({
      data: {
        transcript,
        claudeResponse: claudeText,
        usedClaudeModel: usedModel,
        audio: `data:audio/mpeg;base64,${audioBase64}`,
      }
    });
  } catch (err) {
    console.error('Function error:', err);
    res.status(500).send(err.message || 'Internal error');
  }
});
