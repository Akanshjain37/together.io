import { useState, useRef, useCallback } from 'react';

type VoiceStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

export const useVoiceRecording = () => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasPermission(true);
      setError(null);
      // Stop the stream immediately after getting permission
      stream.getTracks().forEach(track => track.stop());
      return true;
    } catch (err) {
      setError('Microphone access denied. Please allow microphone access to use this feature.');
      setHasPermission(false);
      return false;
    }
  }, []);

  const startRecording = useCallback(async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      
      audioChunksRef.current = [];
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setStatus('listening');
      setError(null);
    } catch (err) {
      setError('Failed to start recording. Please check your microphone.');
    }
  }, [hasPermission, requestPermission]);

  const stopRecording = useCallback((): Promise<Blob> => {
    return new Promise((resolve) => {
      if (!mediaRecorderRef.current || mediaRecorderRef.current.state === 'inactive') {
        resolve(new Blob());
        return;
      }

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        resolve(audioBlob);
      };

      mediaRecorderRef.current.stop();
      setStatus('thinking');
    });
  }, []);

  const sendToAgent = useCallback(async (audioBlob: Blob) => {
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');

      const response = await fetch('/api/agentCall', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.audio) {
        throw new Error('No audio response received');
      }

      return data.audio;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to communicate with AI agent');
    }
  }, []);

  const playAudioResponse = useCallback(async (audioDataUri: string) => {
    try {
      setStatus('speaking');
      
      // Stop any currently playing audio
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }

      const audio = new Audio(audioDataUri);
      currentAudioRef.current = audio;
      
      return new Promise<void>((resolve, reject) => {
        audio.onended = () => {
          setStatus('idle');
          currentAudioRef.current = null;
          resolve();
        };
        
        audio.onerror = () => {
          setStatus('idle');
          currentAudioRef.current = null;
          reject(new Error('Failed to play audio response'));
        };
        
        audio.play().catch(reject);
      });
    } catch (err) {
      setStatus('idle');
      throw new Error('Failed to play audio response');
    }
  }, []);

  const processVoiceInput = useCallback(async () => {
    try {
      setError(null);
      
      // Start recording
      await startRecording();
      
      // Auto-stop after 10 seconds or manual stop
      return new Promise<void>((resolve, reject) => {
        const timeout = setTimeout(async () => {
          try {
            const audioBlob = await stopRecording();
            const audioResponse = await sendToAgent(audioBlob);
            await playAudioResponse(audioResponse);
            resolve();
          } catch (err) {
            setStatus('idle');
            setError(err instanceof Error ? err.message : 'Unknown error occurred');
            reject(err);
          }
        }, 10000); // 10 second auto-stop

        // Allow manual stop
        (window as any).stopCurrentRecording = async () => {
          clearTimeout(timeout);
          try {
            const audioBlob = await stopRecording();
            const audioResponse = await sendToAgent(audioBlob);
            await playAudioResponse(audioResponse);
            resolve();
          } catch (err) {
            setStatus('idle');
            setError(err instanceof Error ? err.message : 'Unknown error occurred');
            reject(err);
          }
        };
      });
    } catch (err) {
      setStatus('idle');
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
    }
  }, [startRecording, stopRecording, sendToAgent, playAudioResponse]);

  const manualStopRecording = useCallback(async () => {
    if ((window as any).stopCurrentRecording) {
      await (window as any).stopCurrentRecording();
    }
  }, []);

  const stopCurrentAudio = useCallback(() => {
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }
    setStatus('idle');
  }, []);

  const resetError = useCallback(() => {
    setError(null);
  }, []);

  return {
    status,
    error,
    hasPermission,
    requestPermission,
    processVoiceInput,
    manualStopRecording,
    stopCurrentAudio,
    resetError,
  };
};