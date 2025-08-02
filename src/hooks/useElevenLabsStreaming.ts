import { useState, useRef, useCallback, useEffect } from 'react';
import { Conversation } from '@elevenlabs/client';
import { useFirebaseFunctions } from './useFirebaseFunctions';

type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

// Utility function for delays
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

export const useElevenLabsStreaming = () => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [agentResponse, setAgentResponse] = useState<string>('');
  const [userName, setUserName] = useState<string>('Patient');
  const [caregiverName, setCaregiverName] = useState<string>('Dr. Smith');
  
  const streamRef = useRef<MediaStream | null>(null);
  const conversationRef = useRef<Conversation | null>(null);
  const isStartingRef = useRef<boolean>(false);
  const isMountedRef = useRef<boolean>(true);
  const { getSignedUrl } = useFirebaseFunctions();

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

  // Retry logic for startSession to handle WebSocket race conditions
  const startSessionWithRetry = useCallback(async (opts: any) => {
    try {
      return await Conversation.startSession(opts);
    } catch (e: any) {
      if (typeof e?.message === 'string' && e.message.includes('WebSocket is already in CLOSING or CLOSED state')) {
        console.log('WebSocket race condition detected, retrying after delay...');
        await sleep(200);
        return await Conversation.startSession(opts);
      }
      throw e;
    }
  }, []);

  // Safe message sending that only works when connected
  const safeSendUserMessage = useCallback((msg: string) => {
    const conv = conversationRef.current;
    if (conv && typeof conv.isOpen === 'function' && conv.isOpen()) {
      conv.sendUserMessage(msg);
    } else {
      console.warn('Cannot send message, not connected');
    }
  }, []);

  const endCall = useCallback(async () => {
    safeSetIsCallActive(false);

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

      // Proper cleanup with timing to avoid race conditions
      if (conversationRef.current) {
        await conversationRef.current.endSession();
      } else {
        // Give the SDK a moment to fully clean up to avoid the known race
        await sleep(300);
      }

      safeSetStatus('connecting');
      safeSetError(null);

      const signedUrl = await getSignedUrl('agent_2301k1ndm0fjegva7rzj9kf44m78');
      console.log('Got signed URL, starting conversation...');
      console.log('Signed URL:', signedUrl);

      // Use retry logic for startSession
      const conversation = await startSessionWithRetry({ 
        signedUrl, // not `origin`
        connectionType: 'websocket',
        user_id: `user_${Date.now()}`, // optional mapping to your end user
        dynamicVariables: {
          user_name: userName,
          caregiver_name: caregiverName,
          userId: `user_${Date.now()}`,
          sessionId: `session_${Date.now()}`,
          timestamp: Date.now(),
        },
        // if you need to override system prompt/language, enable overrides in the agent dashboard and use the documented override shape instead of `overrides.client`
        onConnect: ({ conversationId }) => {
          console.log('Connected to conversation:', conversationId);
          safeSetStatus('listening');
          safeSetIsCallActive(true);
        },
        onMessage: ({ message, source }) => {
          if (source === 'ai') safeSetAgentResponse(message);
          else safeSetTranscript(message);
        },
        onError: (message, context) => {
          console.error('Conversation error:', message, context);
          safeSetError(`Conversation error: ${message}`);
          safeSetStatus('error');
          safeSetIsCallActive(false);
        },
        onDisconnect: () => {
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
        if (conversationRef.current && typeof conversationRef.current.isOpen === 'function' && conversationRef.current.isOpen()) {
          console.log('Testing agent with text message...');
          try {
            safeSendUserMessage('Hello, can you hear me?');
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
    conversationRef.current,
    safeSetAgentResponse,
    safeSetError,
    safeSetIsCallActive,
    safeSetStatus,
    startSessionWithRetry,
    safeSendUserMessage,
    userName,
    caregiverName,
  ]);

  const resetError = useCallback(() => {
    safeSetError(null);
  }, [safeSetError]);

  // Cleanup on unmount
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
    userName,
    setUserName,
    caregiverName,
    setCaregiverName,
  };
};
