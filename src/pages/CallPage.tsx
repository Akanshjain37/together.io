import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VoiceIndicator } from '@/components/VoiceIndicator';
import { useVoiceRecording } from '@/hooks/useVoiceRecording';
import { Phone, PhoneOff, Mic, AlertCircle, Chrome, Bug, Eye, EyeOff } from 'lucide-react';

const CallPage = () => {
  const navigate = useNavigate();
  const [devMode, setDevMode] = useState(false);
  
  const {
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
  } = useVoiceRecording();

  useEffect(() => {
    // Request permission when component mounts
    if (speechApiSupported) {
      requestPermission();
    }
  }, [requestPermission, speechApiSupported]);



  const handleStartCall = async () => {
    resetError();
    const success = await startCall();
    if (!success) {
      console.log('Failed to start call');
    }
  };

  const handleEndCall = () => {
    endCall();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Dev Mode Toggle */}
      <div className="absolute top-4 right-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDevMode(!devMode)}
          className="text-slate-400 hover:text-white"
        >
          {devMode ? <EyeOff className="w-4 h-4 mr-2" /> : <Bug className="w-4 h-4 mr-2" />}
          {devMode ? 'Hide Debug' : 'Dev Mode'}
        </Button>
      </div>

      {/* Dev Mode Debug Panel */}
      {devMode && (
        <div className="absolute top-16 right-4 w-80 bg-slate-800/90 border border-slate-600 rounded-lg p-4 z-10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-white">Debug Panel</h3>
            <div className="text-xs text-slate-400">
              Status: {status}
            </div>
          </div>
          
          <div className="space-y-3">
            <div>
              <label className="text-xs text-slate-400 block mb-1">Current Transcript:</label>
              <div className="bg-slate-700/50 rounded p-2 min-h-[3rem] text-sm text-slate-200">
                {currentTranscript || 'Listening...'}
              </div>
            </div>
            
            <div>
              <label className="text-xs text-slate-400 block mb-1">Final Transcript:</label>
              <div className="bg-slate-700/50 rounded p-2 min-h-[3rem] text-sm text-slate-200">
                {finalTranscript || 'No final transcript yet'}
              </div>
            </div>
            
            <div>
              <label className="text-xs text-slate-400 block mb-1">Claude's Response:</label>
              <div className="bg-slate-700/50 rounded p-2 min-h-[3rem] text-sm text-slate-200">
                {claudeResponse || 'Waiting for Claude...'}
              </div>
            </div>
            
            <div className="text-xs text-slate-400">
              <div>Call Active: {isCallActive ? 'Yes' : 'No'}</div>
              <div>Has Permission: {hasPermission ? 'Yes' : 'No'}</div>
              <div>Speech API: {speechApiSupported ? 'Supported' : 'Not Supported'}</div>
            </div>
          </div>
        </div>
      )}

      {/* Call Header */}
      <div className="flex-shrink-0 p-6 text-center">
        <div className="max-w-sm mx-auto">
          <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center shadow-xl">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-slate-500 to-slate-600 flex items-center justify-center">
              <Mic className="w-10 h-10 text-white" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-white mb-2">AI Assistant</h2>
          <p className="text-slate-300 text-sm">
            {!isCallActive ? 'Tap to start conversation' : 'Connected'}
          </p>
        </div>
      </div>

      {/* Call Status Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        {/* Browser Support Check */}
        {!speechApiSupported && (
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-lg p-6 mb-6 max-w-md">
            <div className="text-center">
              <Chrome className="w-12 h-12 text-orange-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-orange-200 mb-2">Browser Not Supported</h3>
              <p className="text-sm text-orange-300 mb-4">
                Voice calls require Chrome, Edge, or Safari. Please switch browsers to continue.
              </p>
            </div>
          </div>
        )}

        {/* Error Messages */}
        {error && speechApiSupported && (
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6 max-w-md">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-red-200">{error}</p>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={resetError}
                  className="text-red-300 hover:text-red-200 p-0 h-auto mt-2"
                >
                  Dismiss
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Permission Request */}
        {speechApiSupported && !hasPermission && !error && (
          <div className="bg-slate-700/30 border border-slate-600 rounded-lg p-6 mb-6 max-w-md">
            <div className="text-center">
              <Mic className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">Microphone Access Required</h3>
              <p className="text-sm text-slate-300 mb-4">
                Allow microphone access to start your voice conversation with the AI assistant.
              </p>
              <Button onClick={requestPermission} className="bg-blue-600 hover:bg-blue-700">
                Allow Microphone
              </Button>
            </div>
          </div>
        )}

        {/* Voice Status Indicator */}
        {hasPermission && speechApiSupported && (
          <div className="mb-8">
            <VoiceIndicator status={status} />
          </div>
        )}

        {/* Call Status Text */}
        {isCallActive && (
          <div className="text-center mb-8">
            <p className="text-slate-300 text-sm">
              {status === 'connecting' && 'Initializing voice recognition...'}
              {status === 'listening' && 'Listening for your voice...'}
              {status === 'thinking' && 'AI is processing your message...'}
              {status === 'speaking' && 'AI is responding...'}
            </p>
          </div>
        )}
      </div>

      {/* Call Controls */}
      <div className="flex-shrink-0 p-6">
        <div className="max-w-sm mx-auto">
          {!isCallActive ? (
            <div className="space-y-4">
              {speechApiSupported && hasPermission && (
                <Button
                  onClick={handleStartCall}
                  size="lg"
                  className="w-full h-16 bg-green-600 hover:bg-green-700 text-white rounded-full shadow-lg text-lg font-medium"
                >
                  <Phone className="w-6 h-6 mr-2" />
                  Start Call
                </Button>
              )}
              <Button
                onClick={() => navigate('/')}
                variant="ghost"
                className="w-full text-slate-400 hover:text-white"
              >
                Back to Home
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* End Call Button */}
              <Button
                onClick={handleEndCall}
                size="lg"
                className="w-full h-16 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg text-lg font-medium"
              >
                <PhoneOff className="w-6 h-6 mr-2" />
                End Call
              </Button>
              
              {/* Call Duration (simulated) */}
              <div className="text-center">
                <p className="text-xs text-slate-500">
                  Voice conversation active
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CallPage;