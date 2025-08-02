import { useState, useRef, useCallback, useEffect } from 'react';
import { useFirebaseFunctions } from './useFirebaseFunctions';

type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export const useElevenLabsStreaming = () => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [agentResponse, setAgentResponse] = useState<string>('');
  
  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);

  const { getSignedUrl } = useFirebaseFunctions();

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasPermission(true);
      setError(null);
      streamRef.current = stream;
      return true;
    } catch (err) {
      setError('Microphone access denied. Please allow microphone access to use this feature.');
      setHasPermission(false);
      return false;
    }
  }, []);

  const startCall = useCallback(async () => {
    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) return false;
    }

    try {
      setStatus('connecting');
      setError(null);
      setIsCallActive(true);

      // Get signed URL from function
      const result = await getSignedUrl();
      const signedUrl = result.signedUrl;

      console.log('Connecting to ElevenLabs WebSocket...');
      
      // Connect to WebSocket
      const ws = new WebSocket(signedUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('WebSocket connected to ElevenLabs agent');
        setStatus('listening');
        
        // Send initiation message
        ws.send(JSON.stringify({
          type: 'conversation_init',
          data: {
            voice_id: '21m00Tcm4TlvDq8ikWAM'
          }
        }));

        // Set up heartbeat to keep connection alive
        const heartbeat = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          } else {
            clearInterval(heartbeat);
          }
        }, 30000); // Send ping every 30 seconds

        // Start recording and streaming audio
        if (streamRef.current) {
          const mediaRecorder = new MediaRecorder(streamRef.current, {
            mimeType: 'audio/webm;codecs=opus'
          });
          mediaRecorderRef.current = mediaRecorder;

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0 && ws.readyState === WebSocket.OPEN) {
              // Convert audio blob to base64 and send
              const reader = new FileReader();
              reader.onload = () => {
                const base64Audio = reader.result as string;
                console.log('Sending audio chunk, size:', event.data.size);
                ws.send(JSON.stringify({
                  type: 'audio',
                  data: base64Audio.split(',')[1] // Remove data:audio/webm;base64, prefix
                }));
              };
              reader.readAsDataURL(event.data);
            }
          };

          mediaRecorder.start(100); // Send audio chunks every 100ms
          console.log('Started recording audio...');
        }
      };

      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        console.log('WebSocket message:', data);
        
        if (data.type === 'conversation_initiation_metadata') {
          console.log('Conversation initiated with metadata:', data.conversation_initiation_metadata_event);
          // Keep the connection alive after initiation
          
          // Send a test message to see if the agent responds
          setTimeout(() => {
            if (ws.readyState === WebSocket.OPEN) {
              console.log('Sending test message to agent...');
              ws.send(JSON.stringify({
                type: 'text',
                data: 'Hello, can you hear me?'
              }));
            }
          }, 1000);
        } else if (data.type === 'agent_response') {
          setAgentResponse(data.text || 'Agent responded');
          setStatus('speaking');
          
          // Play audio response
          if (data.audio) {
            const audio = new Audio(data.audio);
            currentAudioRef.current = audio;
            audio.onended = () => {
              setStatus('listening');
            };
            audio.play();
          }
        } else if (data.type === 'transcript') {
          setTranscript(data.text || '');
        } else if (data.type === 'error') {
          console.error('Agent error:', data.error);
          setError(`Agent error: ${data.error}`);
          setStatus('error');
        } else if (data.type === 'text') {
          console.log('Received text message:', data);
          setTranscript(data.text || '');
        } else if (data.type === 'audio') {
          console.log('Received audio message:', data);
          // Play received audio
          if (data.audio) {
            const audio = new Audio(data.audio);
            currentAudioRef.current = audio;
            audio.onended = () => {
              setStatus('listening');
            };
            audio.play();
          }
        } else {
          console.log('Unhandled message type:', data.type, data);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setError('WebSocket connection failed');
        setStatus('error');
      };

      ws.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setStatus('idle');
        setIsCallActive(false);
        
        if (event.code !== 1000) {
          setError(`WebSocket closed unexpectedly: ${event.code} - ${event.reason}`);
        }
      };

      return true;
    } catch (err) {
      console.error('Failed to start call:', err);
      setError('Failed to start call. Please check your microphone.');
      setIsCallActive(false);
      setStatus('idle');
      return false;
    }
  }, [hasPermission, requestPermission, getSignedUrl]);

  const endCall = useCallback(() => {
    setIsCallActive(false);
    
    // Close WebSocket
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    // Stop recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }

    // Stop current audio
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }

    // Stop media stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    setStatus('idle');
    setTranscript('');
    setAgentResponse('');
  }, []);

  const resetError = useCallback(() => {
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      endCall();
    };
  }, [endCall]);

  return {
    status,
    error,
    hasPermission,
    isCallActive,
    transcript,
    agentResponse,
    requestPermission,
    startCall,
    endCall,
    resetError,
  };
}; 