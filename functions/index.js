import functions from 'firebase-functions';
import admin from 'firebase-admin';
import fetch from 'node-fetch';
import Busboy from 'busboy';
import { OpenAI } from 'openai';

admin.initializeApp();
const db = admin.firestore();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const elevenKey = process.env.ELEVENLABS_API_KEY;
const elevenVoice = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';

export const agentCall = functions.https.onRequest(async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).send('Method Not Allowed');
    return;
  }

  const busboy = Busboy({ headers: req.headers });
  let audioBuffer = Buffer.alloc(0);

  busboy.on('file', (_name, file) => {
    file.on('data', (d) => {
      audioBuffer = Buffer.concat([audioBuffer, d]);
    });
  });

  busboy.on('finish', async () => {
    try {
      if (!audioBuffer.length) {
        res.status(400).send('No audio');
        return;
      }

      const transcription = await openai.audio.transcriptions.create({
        model: 'whisper-1',
        file: audioBuffer,
        response_format: 'text',
      });

      const doc = await db.collection('calls').add({
        transcript: transcription,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      const text = `Good morning! You said: ${transcription}`;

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
        id: doc.id,
        transcript: transcription,
        audio: `data:audio/mpeg;base64,${audioBase64}`,
      });
    } catch (err) {
      console.error(err);
      res.status(500).send(err.message || 'Internal error');
    }
  });

  busboy.end(req.rawBody);
});
