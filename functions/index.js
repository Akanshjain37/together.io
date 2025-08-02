import functions from 'firebase-functions';
import fetch from 'node-fetch';

const elevenKey = process.env.ELEVENLABS_API_KEY;
const elevenVoice = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';

export const agentCall = functions.https.onRequest(async (req, res) => {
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

    const text = `Good morning! You said: ${transcript}`;

    const ttsResp = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${elevenVoice}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': elevenKey,
          'Content-Type': 'application/json',
          Accept: 'audio/mpeg',
        },
        body: JSON.stringify({ text, model_id: 'eleven_monolingual_v1' }),
      }
    );

    if (!ttsResp.ok) {
      throw new Error(`ElevenLabs error: ${await ttsResp.text()}`);
    }

    const audio = await ttsResp.arrayBuffer();
    const audioBase64 = Buffer.from(audio).toString('base64');

    res.json({
      transcript: transcript,
      audio: `data:audio/mpeg;base64,${audioBase64}`,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message || 'Internal error');
  }
});
