interface VoiceIndicatorProps {
  status: 'listening' | 'thinking' | 'speaking' | 'idle' | 'connecting' | 'error';
}

export const VoiceIndicator = ({ status }: VoiceIndicatorProps) => {
  if (status === 'idle') return null;

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Status Circle */}
      <div 
        className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 ${
          status === 'listening' ? 'bg-voice-listening pulse-listening' :
          status === 'thinking' ? 'bg-voice-thinking pulse-thinking' :
          status === 'speaking' ? 'bg-voice-speaking pulse-speaking' :
          status === 'connecting' ? 'bg-voice-thinking pulse-thinking' :
          status === 'error' ? 'bg-red-500 pulse-error' :
          'bg-muted'
        }`}
      >
        {status === 'speaking' && (
          <div className="waveform">
            <div className="waveform-bar"></div>
            <div className="waveform-bar"></div>
            <div className="waveform-bar"></div>
            <div className="waveform-bar"></div>
            <div className="waveform-bar"></div>
          </div>
        )}
        {status === 'error' && (
          <div className="text-white text-2xl">⚠️</div>
        )}
      </div>

      {/* Status Text */}
      <p className="text-lg font-medium capitalize">
        {status === 'listening' ? 'Listening...' :
         status === 'thinking' ? 'Thinking...' :
         status === 'speaking' ? 'Speaking...' :
         status === 'connecting' ? 'Connecting...' :
         status === 'error' ? 'Error' : ''}
      </p>
    </div>
  );
};