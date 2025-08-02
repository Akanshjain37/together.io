import { useState, useRef, useCallback, useEffect } from 'react';
import { Conversation } from '@elevenlabs/client';
import { useFirebaseFunctions } from './useFirebaseFunctions';

type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export const useElevenLabsStreaming = () => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [agentResponse, setAgentResponse] = useState<string>('');

  const conversationRef = useRef<Conversation | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isStartingRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const inputEnabledRef = useRef(false);
  const { getSignedUrl } = useFirebaseFunctions();

  const safeSendAudio = useCallback((payload: any) => {
    const conv = conversationRef.current;
    if (!conv || typeof conv.isOpen !== 'function' || !conv.isOpen()) return;
    try {
      // The SDK handles audio internally, so we don't need to send manually
      console.log('Audio would be sent:', payload);
    } catch (e) {
      console.warn('Skipped send after socket closed', e);
    }
  }, []);

  const safeSetStatus = useCallback((s: VoiceStatus) => {
    if (isMountedRef.current) setStatus(s);
  }, []);
  const safeSetError = useCallback((e: string | null) => {
    if (isMountedRef.current) setError(e);
  }, []);
  const safeSetIsCallActive = useCallback((v: boolean) => {
    if (isMountedRef.current) setIsCallActive(v);
  }, []);
  const safeSetAgentResponse = useCallback((r: string) => {
    if (isMountedRef.current) setAgentResponse(r);
  }, []);
  const safeSetTranscript = useCallback((t: string) => {
    if (isMountedRef.current) setTranscript(t);
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      if (streamRef.current) {
        setHasPermission(true);
        safeSetError(null);
        return true;
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasPermission(true);
      safeSetError(null);
      streamRef.current = stream;
      return true;
    } catch (err) {
      safeSetError('Microphone access denied. Please allow microphone access to use this feature.');
      setHasPermission(false);
      return false;
    }
  }, [safeSetError]);

  const endCall = useCallback(async () => {
    safeSetIsCallActive(false);
    inputEnabledRef.current = false;

    if (conversationRef.current) {
      try {
        await conversationRef.current.endSession();
      } catch (_) {
        // swallow intentionally
      }
      conversationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    safeSetStatus('idle');
    safeSetTranscript('');
    safeSetAgentResponse('');
  }, [safeSetAgentResponse, safeSetIsCallActive, safeSetStatus, safeSetTranscript]);

  const startCall = useCallback(async () => {
    if (isCallActive || status === 'connecting' || isStartingRef.current) return false;
    isStartingRef.current = true;

    try {
      if (!hasPermission) {
        const granted = await requestPermission();
        if (!granted) return false;
      }

      if (conversationRef.current) {
        try {
          await conversationRef.current.endSession();
        } catch (_) {}
        conversationRef.current = null;
      }

      safeSetStatus('connecting');
      safeSetError(null);

      const signedUrl = await getSignedUrl('agent_2301k1ndm0fjegva7rzj9kf44m78');
      console.log('Got signed URL, starting conversation...');

      // Start conversation with ElevenLabs SDK
      const conversation = await Conversation.startSession({
        signedUrl,
        onConnect: ({ conversationId }) => {
          console.log('Connected to conversation:', conversationId);
          safeSetStatus('listening');
          safeSetIsCallActive(true);
          
          // Add a small delay before enabling input to avoid race conditions
          setTimeout(() => {
            inputEnabledRef.current = true;
            console.log('Input enabled after connection delay');
          }, 1000);
        },
        onMessage: ({ message, source }) => {
          console.log('Message:', source, message);
          if (source === 'ai') {
            safeSetAgentResponse(message);
          } else {
            safeSetTranscript(message);
          }
        },
        onModeChange: ({ mode }) => {
          console.log('Mode changed to:', mode);
          if (mode === 'speaking') {
            safeSetStatus('speaking');
          } else if (mode === 'listening') {
            safeSetStatus('listening');
          }
        },
        onStatusChange: ({ status: connectionStatus }) => {
          console.log('Connection status:', connectionStatus);
          if (connectionStatus === 'connected') {
            inputEnabledRef.current = true;
          } else {
            inputEnabledRef.current = false;
          }
          if (connectionStatus === 'disconnected') {
            safeSetStatus('idle');
            safeSetIsCallActive(false);
          }
        },
        onError: (message, context) => {
          console.error('Conversation error:', message, context);
          inputEnabledRef.current = false;
          safeSetError(`Conversation error: ${message}`);
          safeSetStatus('error');
          safeSetIsCallActive(false);
        },
        onDisconnect: () => {
          console.log('Conversation disconnected');
          inputEnabledRef.current = false;
          safeSetStatus('idle');
          safeSetIsCallActive(false);
        },
        onDebug: debugInfo => {
          console.log('Debug info:', debugInfo);
        },
      });

      conversationRef.current = conversation;
      console.log('Conversation started successfully');
      
      // Test if the agent responds to text messages
      setTimeout(() => {
        if (conversationRef.current && conversationRef.current.isOpen()) {
          console.log('Testing agent with text message...');
          try {
            conversationRef.current.sendUserMessage('Hello, can you hear me?');
          } catch (e) {
            console.error('Failed to send test message:', e);
          }
        }
      }, 2000);
      
      return true;
    } catch (err) {
      console.error('Failed to start call:', err);
      safeSetError('Failed to start call. Please check your microphone and try again.');
      safeSetIsCallActive(false);
      safeSetStatus('idle');
      return false;
    } finally {
      isStartingRef.current = false;
    }
  }, [
    hasPermission,
    requestPermission,
    getSignedUrl,
    isCallActive,
    status,
    safeSetAgentResponse,
    safeSetError,
    safeSetIsCallActive,
    safeSetStatus,
  ]);

  const resetError = useCallback(() => {
    safeSetError(null);
  }, [safeSetError]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      void endCall();
    };
  }, [endCall]);

  // Suppress WebSocket errors from ElevenLabs SDK internals
  useEffect(() => {
    const originalConsoleError = console.error;
    console.error = (...args) => {
      const message = args[0];
      if (typeof message === 'string' && message.includes('WebSocket is already in CLOSING or CLOSED state')) {
        // Suppress this specific error from ElevenLabs SDK
        console.warn('Suppressed WebSocket error from ElevenLabs SDK:', ...args);
        return;
      }
      originalConsoleError.apply(console, args);
    };

    return () => {
      console.error = originalConsoleError;
    };
  }, []);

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
