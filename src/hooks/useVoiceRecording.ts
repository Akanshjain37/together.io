import { useState, useRef, useCallback, useEffect } from 'react';
import { useFirebaseFunctions } from './useFirebaseFunctions';

type VoiceStatus = 'idle' | 'listening' | 'thinking' | 'speaking' | 'connecting';

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export const useVoiceRecording = () => {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState<boolean>(false);
  const [isCallActive, setIsCallActive] = useState<boolean>(false);
  const [speechApiSupported, setSpeechApiSupported] = useState<boolean>(false);
  const [currentTranscript, setCurrentTranscript] = useState<string>('');
  const [finalTranscript, setFinalTranscript] = useState<string>('');
  const [claudeResponse, setClaudeResponse] = useState<string>('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const isProcessingRef = useRef<boolean>(false);
  const lastTranscriptRef = useRef<string>('');

  // Check Web Speech API support on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechApiSupported(!!SpeechRecognition);
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setHasPermission(true);
      setError(null);
      // Store the stream for later use
      streamRef.current = stream;
      return true;
    } catch (err) {
      setError('Microphone access denied. Please allow microphone access to use this feature.');
      setHasPermission(false);
      return false;
    }
  }, []);

  const setupSpeechRecognition = useCallback(() => {
    if (!speechApiSupported) {
      setError('Speech recognition not supported in your browser. Please use Chrome or Edge.');
      return null;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    let lastTranscript = '';
    let hasSpokenContent = false;

    recognition.onstart = () => {
      console.log('Speech recognition started');
      setStatus('listening');
    };

    recognition.onresult = (event: any) => {
      let finalTranscriptText = '';
      let interimTranscriptText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscriptText += transcript;
        } else {
          interimTranscriptText += transcript;
        }
      }

      const currentTranscriptText = finalTranscriptText || interimTranscriptText;
      
      // Update state for debug panel
      setCurrentTranscript(currentTranscriptText);
      if (finalTranscriptText) {
        setFinalTranscript(finalTranscriptText);
      }
      
      if (currentTranscriptText.trim()) {
        hasSpokenContent = true;
        lastTranscript = currentTranscriptText;
        lastTranscriptRef.current = currentTranscriptText; // Store in ref for access in processUserTurn
        
        // Clear any existing silence timer
        if (silenceTimerRef.current) {
          clearTimeout(silenceTimerRef.current);
        }

        // Set a new silence timer for end-of-speech detection
        silenceTimerRef.current = setTimeout(() => {
          if (hasSpokenContent && !isProcessingRef.current) {
            console.log('Detected end of speech, processing audio...');
            processUserTurn();
          }
        }, 2000); // 2 seconds of silence to detect end of turn
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      if (event.error === 'not-allowed') {
        setError('Microphone access denied. Please allow microphone access.');
        setHasPermission(false);
      } else if (event.error === 'no-speech') {
        // Restart recognition if no speech detected
        if (isCallActive && !isProcessingRef.current) {
          setTimeout(() => {
            if (recognitionRef.current && isCallActive) {
              recognition.start();
            }
          }, 100);
        }
      }
    };

    recognition.onend = () => {
      console.log('Speech recognition ended');
      // Restart recognition if call is still active and we're not processing
      if (isCallActive && !isProcessingRef.current && status !== 'speaking') {
        setTimeout(() => {
          if (recognitionRef.current && isCallActive) {
            try {
              recognition.start();
            } catch (err) {
              console.log('Failed to restart recognition:', err);
            }
          }
        }, 100);
      }
    };

    return recognition;
  }, [speechApiSupported, isCallActive, status]);

  const startRecording = useCallback(async () => {
    if (!streamRef.current) return;

    try {
      const mediaRecorder = new MediaRecorder(streamRef.current);
      audioChunksRef.current = [];
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.start();
    } catch (err) {
      console.error('Failed to start recording:', err);
      setError('Failed to start recording. Please check your microphone.');
    }
  }, []);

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
    });
  }, []);

  const { callAgent } = useFirebaseFunctions();

  const sendToAgent = useCallback(async (transcript: string) => {
    try {
      const result = await callAgent(transcript);
      
      if (!result || typeof result !== 'object' || !('audio' in result)) {
        throw new Error('Invalid response from agent');
      }

      // Store Claude's response for dev mode
      if (result.claudeResponse) {
        setClaudeResponse(result.claudeResponse);
      }

      return result.audio as string;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Failed to communicate with AI agent');
    }
  }, [callAgent]);

  const playAudioResponse = useCallback(async (audioDataUri: string) => {
    try {
      setStatus('speaking');
      
      // Stop any currently playing audio
      if (currentAudioRef.current) {
        currentAudioRef.current.pause();
        currentAudioRef.current = null;
      }

      // Stop speech recognition while AI is speaking
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (err) {
          console.log('Recognition already stopped');
        }
      }

      const audio = new Audio(audioDataUri);
      currentAudioRef.current = audio;
      
      return new Promise<void>((resolve, reject) => {
        audio.onended = () => {
          console.log('AI finished speaking, restarting listening...');
          setStatus('listening');
          currentAudioRef.current = null;
          isProcessingRef.current = false;
          
          // Restart speech recognition after AI finishes speaking
          if (isCallActive && recognitionRef.current) {
            setTimeout(() => {
              try {
                console.log('Restarting speech recognition after AI speech...');
                recognitionRef.current.start();
              } catch (err) {
                console.log('Failed to restart recognition after AI speech:', err);
                // Try again after a longer delay
                setTimeout(() => {
                  if (isCallActive && recognitionRef.current) {
                    try {
                      console.log('Retrying speech recognition restart...');
                      recognitionRef.current.start();
                    } catch (retryErr) {
                      console.log('Failed to restart recognition on retry:', retryErr);
                    }
                  }
                }, 1000);
              }
            }, 300); // Shorter delay for more responsive conversation
          }
          
          resolve();
        };
        
        audio.onerror = () => {
          console.log('Audio playback error, restarting listening...');
          setStatus('listening');
          currentAudioRef.current = null;
          isProcessingRef.current = false;
          
          // Restart listening even if audio fails
          if (isCallActive && recognitionRef.current) {
            setTimeout(() => {
              try {
                console.log('Restarting speech recognition after audio error...');
                recognitionRef.current.start();
              } catch (err) {
                console.log('Failed to restart recognition after audio error:', err);
              }
            }, 300);
          }
          
          reject(new Error('Failed to play audio response'));
        };
        
        audio.play().catch(reject);
      });
    } catch (err) {
      console.log('Audio playback failed, restarting listening...');
      setStatus('listening');
      isProcessingRef.current = false;
      
      // Restart listening even if audio fails
      if (isCallActive && recognitionRef.current) {
        setTimeout(() => {
          try {
            console.log('Restarting speech recognition after audio failure...');
            recognitionRef.current.start();
          } catch (restartErr) {
            console.log('Failed to restart recognition after audio failure:', restartErr);
          }
        }, 300);
      }
      
      throw new Error('Failed to play audio response');
    }
  }, [isCallActive]);

  const processUserTurn = useCallback(async () => {
    if (isProcessingRef.current) return;
    
    isProcessingRef.current = true;
    
    try {
      setStatus('thinking');
      
      // Stop speech recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      // Get the transcript from the ref
      const transcript = lastTranscriptRef.current;
      
      if (!transcript || transcript.trim() === '') {
        // No transcript available, restart listening
        setStatus('listening');
        isProcessingRef.current = false;
        if (isCallActive && recognitionRef.current) {
          recognitionRef.current.start();
        }
        return;
      }
      
      const audioResponse = await sendToAgent(transcript);
      await playAudioResponse(audioResponse);
    } catch (err) {
      setStatus('listening');
      isProcessingRef.current = false;
      setError(err instanceof Error ? err.message : 'Unknown error occurred');
      
      // Restart listening even after error
      if (isCallActive && recognitionRef.current) {
        setTimeout(() => {
          try {
            recognitionRef.current.start();
          } catch (restartErr) {
            console.log('Failed to restart after error:', restartErr);
          }
        }, 1000);
      }
    }
  }, [isCallActive, sendToAgent, playAudioResponse]);

  const startCall = useCallback(async () => {
    if (!speechApiSupported) {
      setError('Speech recognition not supported in your browser. Please use Chrome or Edge.');
      return false;
    }

    if (!hasPermission) {
      const granted = await requestPermission();
      if (!granted) return false;
    }

    try {
      setStatus('connecting');
      setError(null);
      setIsCallActive(true);
      isProcessingRef.current = false;

      // Setup speech recognition
      const recognition = setupSpeechRecognition();
      if (!recognition) return false;
      
      recognitionRef.current = recognition;

      // Start recording
      await startRecording();

      // Start speech recognition
      recognition.start();
      
      return true;
    } catch (err) {
      setError('Failed to start call. Please check your microphone.');
      setIsCallActive(false);
      setStatus('idle');
      return false;
    }
  }, [speechApiSupported, hasPermission, requestPermission, setupSpeechRecognition, startRecording]);

  const endCall = useCallback(() => {
    setIsCallActive(false);
    isProcessingRef.current = false;
    
    // Clear silence timer
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }

    // Stop speech recognition
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }

    // Stop current audio
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current = null;
    }

    // Stop recording
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }

    // Stop media stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    setStatus('idle');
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
    speechApiSupported,
    currentTranscript,
    finalTranscript,
    claudeResponse,
    requestPermission,
    startCall,
    endCall,
    resetError,
  };
};