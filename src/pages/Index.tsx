import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Phone, Heart, Shield, Bell, LayoutDashboard, Users } from 'lucide-react';

const Index = () => {
  const navigate = useNavigate();

  const handleStartCall = () => {
    navigate('/call');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-4xl mx-auto text-center">
        {/* Hero Section */}
        <div className="mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="relative">
              <Heart className="w-16 h-16 text-red-500" />
              <Shield className="w-6 h-6 text-blue-500 absolute -top-1 -right-1" />
            </div>
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-red-500 to-blue-600 bg-clip-text text-transparent">
            Together
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            We take care of your loved ones even when you can't be there. 
            Our AI companion checks in on elderly family members, monitors their health, 
            and alerts caregivers when something needs attention.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="bg-card/50 backdrop-blur border rounded-xl p-6">
            <Phone className="w-8 h-8 text-green-500 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Regular Check-ins</h3>
            <p className="text-sm text-muted-foreground">AI companion calls to check on your loved one's well-being</p>
          </div>
          
          <div className="bg-card/50 backdrop-blur border rounded-xl p-6">
            <Heart className="w-8 h-8 text-red-500 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Health Monitoring</h3>
            <p className="text-sm text-muted-foreground">Tracks heart rate, sleep patterns, and medication reminders</p>
          </div>
          
          <div className="bg-card/50 backdrop-blur border rounded-xl p-6">
            <Bell className="w-8 h-8 text-orange-500 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Smart Alerts</h3>
            <p className="text-sm text-muted-foreground">Immediately notifies caregivers when attention is needed</p>
          </div>
        </div>

        {/* How it Works */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-4 text-sm">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                <span className="text-blue-600 font-bold">1</span>
              </div>
              <p className="text-muted-foreground">AI calls your loved one</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-2">
                <span className="text-green-600 font-bold">2</span>
              </div>
              <p className="text-muted-foreground">Checks health & mood</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mb-2">
                <span className="text-orange-600 font-bold">3</span>
              </div>
              <p className="text-muted-foreground">Monitors smart devices</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-2">
                <span className="text-red-600 font-bold">4</span>
              </div>
              <p className="text-muted-foreground">Alerts if needed</p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={handleStartCall}
              size="lg"
              className="text-lg px-8 py-4 h-auto bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700"
            >
              <Phone className="w-6 h-6 mr-2" />
              Start Care Call
            </Button>
            
            <Button
              onClick={() => navigate('/dashboard')}
              size="lg"
              variant="outline"
              className="text-lg px-8 py-4 h-auto"
            >
              <LayoutDashboard className="w-6 h-6 mr-2" />
              View Dashboard
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground">
            Experience how our AI companion cares for your loved ones
          </p>
        </div>

        {/* Trust Indicators */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Family-Focused</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4" />
              <span>24/7 Care</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
