import { useState, useRef, useCallback, useEffect } from 'react';
import { Conversation } from '@elevenlabs/client';
import { useFirebaseFunctions } from './useFirebaseFunctions';
import { getAgentById, PatientAgent } from '../config/agents';

type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

interface UseElevenLabsStreamingProps {
  patientId?: string;
}

export const useElevenLabsStreaming = ({ patientId = 'helen' }: UseElevenLabsStreamingProps = {}) => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [agentResponse, setAgentResponse] = useState<string>('');
  const [patientConfig, setPatientConfig] = useState<any>(null);
  
  const streamRef = useRef<MediaStream | null>(null);
  const conversationRef = useRef<Conversation | null>(null);
  const { getSignedUrl } = useFirebaseFunctions();

  // Load patient configuration
  useEffect(() => {
    const loadPatientConfig = async () => {
      const agent = getAgentById(patientId);
      if (agent?.configFile) {
        try {
          const response = await fetch(`/${agent.configFile}`);
          const config = await response.json();
          setPatientConfig(config);
        } catch (error) {
          console.error('Failed to load patient config:', error);
          setPatientConfig(null);
        }
      } else {
        setPatientConfig(null);
      }
    };

    loadPatientConfig();
  }, [patientId]);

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

      // Get the agent configuration
      const agent = getAgentById(patientId);
      if (!agent) {
        setError(`Patient configuration not found for: ${patientId}`);
        return false;
      }

      // Clean up any existing conversation
      if (conversationRef.current) {
        await conversationRef.current.endSession();
        conversationRef.current = null;
      }

      setStatus('connecting');
      setError(null);

      const signedUrl = await getSignedUrl(agent.agentId);
      console.log('Starting conversation with signed URL for agent:', agent.agentId);

      // Prepare dynamic variables from patient config
      const dynamicVariables: Record<string, any> = {
        userId: `user_${Date.now()}`,
        sessionId: `session_${Date.now()}`,
        timestamp: Date.now(),
        current_time: new Date().toLocaleTimeString(),
        current_date: new Date().toLocaleDateString(),
      };

      // Add patient-specific variables if config is loaded
      // Only include simple string/number values, not arrays or complex objects
      if (patientConfig) {
        Object.keys(patientConfig).forEach(key => {
          const value = patientConfig[key];
          // Only include simple values (string, number, boolean)
          if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
            dynamicVariables[key] = value;
          }
        });

        // Add patient identifier for knowledge base context
        // This tells the ElevenLabs agent which knowledge base context to use
        dynamicVariables.patient_identifier = patientConfig.patient_name || patientId;
        dynamicVariables.knowledge_context = `patient_${patientId}`;
        
        // Include RAG file references (filenames only) for agent context
        if (patientConfig.rag_files && Array.isArray(patientConfig.rag_files)) {
          dynamicVariables.available_knowledge_files = patientConfig.rag_files.join(', ');
          dynamicVariables.knowledge_base_available = 'true';
        }
        
        console.log('Patient knowledge context set:', dynamicVariables.knowledge_context);
      }

      const conversation = await Conversation.startSession({ 
        signedUrl,
        connectionType: 'websocket',
        userId: dynamicVariables.userId,
        dynamicVariables,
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
    patientId,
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
  };
};
