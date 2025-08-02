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
  const [userName, setUserName] = useState<string>('Patient');
  const [caregiverName, setCaregiverName] = useState<string>('Dr. Smith');
  
  const streamRef = useRef<MediaStream | null>(null);
  const conversationRef = useRef<Conversation | null>(null);
  const { getSignedUrl } = useFirebaseFunctions();

  const requestPermission = useCallback(async () => {
    try {
      if (streamRef.current) {
        setHasPermission(true);
        setError(null);
        return true;
      }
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

  const endCall = useCallback(async () => {
    setIsCallActive(false);

    if (conversationRef.current) {
      try {
        await conversationRef.current.endSession();
      } catch (_) {
        // Ignore cleanup errors
      }
      conversationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    setStatus('idle');
    setTranscript('');
    setAgentResponse('');
  }, []);

  const startCall = useCallback(async () => {
    if (isCallActive || status === 'connecting') return false;

    try {
      if (!hasPermission) {
        const granted = await requestPermission();
        if (!granted) return false;
      }

      // Clean up any existing conversation
      if (conversationRef.current) {
        await conversationRef.current.endSession();
        conversationRef.current = null;
      }

      setStatus('connecting');
      setError(null);

      const signedUrl = await getSignedUrl('agent_2301k1ndm0fjegva7rzj9kf44m78');
      console.log('Starting conversation with signed URL...');

      const conversation = await Conversation.startSession({ 
        signedUrl,
        connectionType: 'websocket',
        userId: `user_${Date.now()}`,
        dynamicVariables: {
          user_name: userName,
          caregiver_name: caregiverName,
          userId: `user_${Date.now()}`,
          sessionId: `session_${Date.now()}`,
          timestamp: Date.now(),
        },
        onConnect: ({ conversationId }) => {
          console.log('Connected to conversation:', conversationId);
          setStatus('listening');
          setIsCallActive(true);
        },
        onMessage: ({ message, source }) => {
          if (source === 'ai') {
            setAgentResponse(message);
            setStatus('speaking');
          } else {
            setTranscript(message);
            setStatus('listening');
          }
        },
        onError: (message, context) => {
          console.error('Conversation error:', message, context);
          setError(`Conversation error: ${message}`);
          setStatus('error');
          setIsCallActive(false);
        },
        onDisconnect: () => {
          setStatus('idle');
          setIsCallActive(false);
        },
      });

      conversationRef.current = conversation;
      console.log('Conversation started successfully');
      
      return true;
    } catch (err) {
      console.error('Failed to start call:', err);
      setError('Failed to start call. Please check your microphone and try again.');
      setIsCallActive(false);
      setStatus('idle');
      return false;
    }
  }, [
    hasPermission,
    requestPermission,
    getSignedUrl,
    isCallActive,
    status,
    userName,
    caregiverName,
  ]);

  const resetError = useCallback(() => {
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      void endCall();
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
    userName,
    setUserName,
    caregiverName,
    setCaregiverName,
  };
};
