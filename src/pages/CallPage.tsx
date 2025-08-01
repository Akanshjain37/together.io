import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VoiceIndicator } from '@/components/VoiceIndicator';
import { useVoiceRecording } from '@/hooks/useVoiceRecording';
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react';

const CallPage = () => {
  const navigate = useNavigate();
  const {
    status,
    error,
    hasPermission,
    requestPermission,
    processVoiceInput,
    manualStopRecording,
    stopCurrentAudio,
    resetError,
  } = useVoiceRecording();

  useEffect(() => {
    // Request permission when component mounts
    requestPermission();
  }, [requestPermission]);

  const handleStartTurn = async () => {
    resetError();
    await processVoiceInput();
  };

  const handleStopRecording = () => {
    manualStopRecording();
  };

  const handleEndCall = () => {
    stopCurrentAudio();
    navigate('/');
  };

  const isActiveCall = status !== 'idle';
  const canStartNewTurn = status === 'idle' && hasPermission;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Phone className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">AI Call</h1>
          </div>
          <p className="text-muted-foreground">Voice-only conversation with AI agent</p>
        </div>

        {/* Voice Indicator */}
        <div className="flex justify-center mb-12">
          <VoiceIndicator status={status} />
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 mb-6">
            <p className="text-sm text-destructive text-center">{error}</p>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={resetError}
              className="w-full mt-2"
            >
              Dismiss
            </Button>
          </div>
        )}

        {/* Permission Request */}
        {!hasPermission && !error && (
          <div className="bg-muted/20 border border-muted rounded-lg p-6 mb-6">
            <div className="text-center">
              <Mic className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Microphone Access Required</h3>
              <p className="text-sm text-muted-foreground mb-4">
                This app needs microphone access to record your voice for the AI conversation.
              </p>
              <Button onClick={requestPermission} variant="hero">
                Allow Microphone
              </Button>
            </div>
          </div>
        )}

        {/* Call Controls */}
        {hasPermission && (
          <div className="space-y-4">
            {/* Main Action Button */}
            {status === 'idle' ? (
              <Button
                onClick={handleStartTurn}
                size="lg"
                variant="voice"
                className="w-full h-16 text-lg"
              >
                <Mic className="w-6 h-6" />
                Start Speaking
              </Button>
            ) : status === 'listening' ? (
              <Button
                onClick={handleStopRecording}
                size="lg"
                variant="voice-thinking"
                className="w-full h-16 text-lg"
              >
                <MicOff className="w-6 h-6" />
                Stop Recording
              </Button>
            ) : (
              <Button
                size="lg"
                variant={status === 'thinking' ? 'voice-thinking' : 'voice-speaking'}
                className="w-full h-16 text-lg"
                disabled
              >
                {status === 'thinking' ? 'AI is thinking...' : 'AI is speaking...'}
              </Button>
            )}

            {/* Secondary Controls */}
            <div className="flex gap-3">
              <Button
                onClick={handleEndCall}
                variant="destructive"
                size="lg"
                className="flex-1"
              >
                <PhoneOff className="w-5 h-5" />
                End Call
              </Button>
              
              {canStartNewTurn && (
                <Button
                  onClick={handleStartTurn}
                  variant="outline"
                  size="lg"
                  className="flex-1"
                >
                  New Turn
                </Button>
              )}
            </div>

            {/* Status Information */}
            <div className="text-center text-sm text-muted-foreground mt-8">
              {status === 'idle' && 'Ready for your voice input'}
              {status === 'listening' && 'Recording will auto-stop in 10 seconds'}
              {status === 'thinking' && 'Processing your message...'}
              {status === 'speaking' && 'Listen to the AI response'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CallPage;