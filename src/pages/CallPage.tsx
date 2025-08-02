import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { VoiceIndicator } from '@/components/VoiceIndicator';
import { useElevenLabsStreaming } from '@/hooks/useElevenLabsStreaming';
import { PATIENT_AGENTS, getAgentById } from '@/config/agents';
import { Phone, PhoneOff, Mic, AlertCircle, Chrome, Bug, Eye, EyeOff, Users } from 'lucide-react';

const CallPage = () => {
  const navigate = useNavigate();
  const [devMode, setDevMode] = useState(false);
  const [selectedPatientId, setSelectedPatientId] = useState('helen');
  const [patientConfig, setPatientConfig] = useState<any>(null);
  
  // Load patient configuration when selection changes
  useEffect(() => {
    const loadPatientConfig = async () => {
      const agent = getAgentById(selectedPatientId);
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
  }, [selectedPatientId]);

  const {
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
  } = useElevenLabsStreaming({ patientId: selectedPatientId });

  useEffect(() => {
    // Request permission when component mounts
    requestPermission();
  }, [requestPermission]);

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
          {devMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </Button>
      </div>

      {/* Patient Selection */}
      <div className="absolute top-4 left-4">
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-lg p-3 border border-slate-600">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-300">Patient:</span>
          </div>
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="helen">Helen (Alzheimer's Patient)</option>
            <option value="robert">Robert (Heart Patient)</option>
            <option value="doctor">Dr. Medical Companion</option>
          </select>
          {patientConfig && (
            <div className="mt-2 text-xs text-slate-400">
              {patientConfig.patient_name} ({patientConfig.patient_age})
            </div>
          )}
        </div>
      </div>

      {/* Dev Mode Debug Panel */}
      {devMode && (
        <div className="absolute top-16 right-4 w-80 bg-slate-800/90 border border-slate-600 rounded-lg p-4 z-10">
          <div className="flex items-center gap-2 mb-3">
            <Bug className="w-4 h-4 text-orange-400" />
            <span className="text-sm font-medium text-white">Debug Panel</span>
          </div>
          
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Status:</span>
              <span className="text-white">{status}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Permission:</span>
              <span className="text-white">{hasPermission ? 'Granted' : 'Denied'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Call Active:</span>
              <span className="text-white">{isCallActive ? 'Yes' : 'No'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Patient:</span>
              <span className="text-white">{selectedPatientId}</span>
            </div>
            {patientConfig && (
              <div className="mt-2 pt-2 border-t border-slate-600">
                <div className="text-slate-300 font-medium mb-1">Patient Info:</div>
                <div className="text-slate-400">{patientConfig.patient_name}, {patientConfig.patient_age}</div>
                <div className="text-slate-400 text-xs mt-1">{patientConfig.medical_condition}</div>
              </div>
            )}
            {transcript && (
              <div className="mt-2 pt-2 border-t border-slate-600">
                <div className="text-slate-300 font-medium mb-1">Transcript:</div>
                <div className="text-slate-400 text-xs">{transcript}</div>
              </div>
            )}
            {agentResponse && (
              <div className="mt-2 pt-2 border-t border-slate-600">
                <div className="text-slate-300 font-medium mb-1">Agent Response:</div>
                <div className="text-slate-400 text-xs">{agentResponse}</div>
              </div>
            )}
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
        {/* Error Messages */}
        {error && (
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
        {!hasPermission && !error && (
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
        {hasPermission && (
          <div className="mb-8">
            <VoiceIndicator status={status} />
          </div>
        )}

        {/* Call Status Text */}
        {isCallActive && (
          <div className="text-center mb-8">
            <p className="text-slate-300 text-sm">
              {status === 'connecting' && 'Connecting to AI agent...'}
              {status === 'listening' && 'Listening for your voice...'}
              {status === 'speaking' && 'AI is responding...'}
              {status === 'error' && 'Connection error'}
            </p>
          </div>
        )}
      </div>

      {/* Call Controls */}
      <div className="flex-shrink-0 p-6">
        <div className="max-w-sm mx-auto">
          {!isCallActive ? (
            <div className="space-y-4">
              {hasPermission && (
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
                  Real-time conversation active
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