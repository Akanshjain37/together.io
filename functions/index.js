import functions from 'firebase-functions';
import fetch from 'node-fetch';
import Anthropic from '@anthropic-ai/sdk';

const elevenKey = process.env.ELEVENLABS_API_KEY;
const elevenVoice = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export const agentCall = functions.https.onRequest(async (req, res) => {
  // Set CORS headers
  res.set('Access-Control-Allow-Origin', '*');
  res.set('Access-Control-Allow-Methods', 'GET, POST');
  res.set('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  try {
    const { transcript } = req.body;

    if (!transcript) {
      res.status(400).send('No transcript provided');
      return;
    }

    // Send transcript to Claude
    const claudeResponse = await anthropic.messages.create({
      model: 'claude-3-sonnet-20240229',
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: `You are a helpful AI assistant. The user said: "${transcript}". Please respond naturally and conversationally. Keep your response concise and friendly.`
        }
      ]
    });

    const claudeText = claudeResponse.content[0].text;

    // Convert Claude's response to speech using ElevenLabs
    const ttsResp = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${elevenVoice}`,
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
      transcript: transcript,
      claudeResponse: claudeText,
      audio: `data:audio/mpeg;base64,${audioBase64}`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message || 'Internal error');
  }
});
