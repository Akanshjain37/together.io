import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Phone, Mic, Zap, LayoutDashboard } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  const handleStartCall = () => {
    navigate('/call');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-2xl mx-auto text-center">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="relative">
              <Phone className="w-16 h-16 text-primary" />
              <Zap className="w-6 h-6 text-accent absolute -top-1 -right-1" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            AI Phone Caller Demo
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-lg mx-auto">
            Experience the future of voice AI with real-time conversations powered by advanced speech recognition and synthesis.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-card/50 backdrop-blur border rounded-xl p-6">
            <Mic className="w-8 h-8 text-voice-listening mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Voice Recognition</h3>
            <p className="text-sm text-muted-foreground">Advanced speech-to-text processing</p>
          </div>
          
          <div className="bg-card/50 backdrop-blur border rounded-xl p-6">
            <Zap className="w-8 h-8 text-voice-thinking mx-auto mb-3" />
            <h3 className="font-semibold mb-2">AI Processing</h3>
            <p className="text-sm text-muted-foreground">Intelligent conversation responses</p>
          </div>
          
          <div className="bg-card/50 backdrop-blur border rounded-xl p-6">
            <Phone className="w-8 h-8 text-voice-speaking mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Natural Speech</h3>
            <p className="text-sm text-muted-foreground">Human-like voice synthesis</p>
          </div>
        </div>

        {/* CTA */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={handleStartCall}
              size="lg"
              variant="hero"
              className="text-lg px-8 py-4 h-auto"
            >
              <Phone className="w-6 h-6" />
              Start Call
            </Button>
            
            <Button
              onClick={() => navigate('/dashboard')}
              size="lg"
              variant="outline"
              className="text-lg px-8 py-4 h-auto"
            >
              <LayoutDashboard className="w-6 h-6" />
              View Dashboard
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Start a voice conversation or manage patient care information
          </p>
        </div>
      </div>
    </div>
  );
};

export default Index;
