import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Heart, TrendingUp, TrendingDown, Minus, Activity, Users, AlertTriangle, CheckCircle } from "lucide-react"

export function HealthStatusOverview() {
  const healthMetrics = [
    {
      title: "Medication Adherence",
      value: 92,
      unit: "%",
      trend: "up",
      description: "Excellent this week",
      color: "success"
    },
    {
      title: "Mood Trend",
      value: 8.2,
      unit: "/10",
      trend: "up", 
      description: "Improving daily",
      color: "success"
    },
    {
      title: "Family Contact",
      value: 4,
      unit: "calls",
      trend: "stable",
      description: "This week",
      color: "info"
    },
    {
      title: "Activity Level",
      value: 75,
      unit: "%",
      trend: "down",
      description: "Less than usual",
      color: "warning"
    }
  ]

  const alerts = [
    {
      type: "success",
      message: "Blood pressure readings have been stable for 2 weeks",
      action: "Continue current routine"
    },
    {
      type: "warning", 
      message: "Doctor appointment scheduled for next Tuesday",
      action: "Prepare questions"
    }
  ]

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-success" />
      case 'down': return <TrendingDown className="h-4 w-4 text-destructive" />
      default: return <Minus className="h-4 w-4 text-muted-foreground" />
    }
  }

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-success" />
      case 'warning': return <AlertTriangle className="h-5 w-5 text-warning" />
      default: return <AlertTriangle className="h-5 w-5 text-muted-foreground" />
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-elderly-xl">
          <Heart className="h-6 w-6 text-primary" />
          Health Dashboard
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Health Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {healthMetrics.map((metric, index) => (
            <div key={index} className="border rounded-lg p-4 bg-card hover:bg-muted/50 gentle-transition">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-elderly-base font-medium text-foreground">
                  {metric.title}
                </h4>
                {getTrendIcon(metric.trend)}
              </div>
              
              <div className="mb-2">
                <span className="text-elderly-xl font-bold text-foreground">
                  {metric.value}
                </span>
                <span className="text-elderly-base text-muted-foreground ml-1">
                  {metric.unit}
                </span>
              </div>
              
              {/* Progress bar for percentage metrics */}
              {metric.unit === "%" && (
                <Progress 
                  value={metric.value} 
                  className="h-2 mb-2"
                />
              )}
              
              <p className="text-sm text-muted-foreground">
                {metric.description}
              </p>
            </div>
          ))}
        </div>

        {/* Recent Vitals Section */}
        <div className="border rounded-lg p-4 bg-card">
          <h4 className="text-elderly-lg font-medium mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Recent Vital Signs
          </h4>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-3 rounded-lg bg-background">
              <p className="text-elderly-base font-medium">Blood Pressure</p>
              <p className="text-elderly-xl font-bold text-success">128/82</p>
              <p className="text-sm text-muted-foreground">Yesterday</p>
            </div>
            
            <div className="text-center p-3 rounded-lg bg-background">
              <p className="text-elderly-base font-medium">Heart Rate</p>
              <p className="text-elderly-xl font-bold text-success">72 bpm</p>
              <p className="text-sm text-muted-foreground">Yesterday</p>
            </div>
            
            <div className="text-center p-3 rounded-lg bg-background">
              <p className="text-elderly-base font-medium">Weight</p>
              <p className="text-elderly-xl font-bold text-success">142 lbs</p>
              <p className="text-sm text-muted-foreground">3 days ago</p>
            </div>
          </div>
        </div>

        {/* Health Alerts */}
        <div className="space-y-3">
          <h4 className="text-elderly-lg font-medium">Health Notifications</h4>
          
          {alerts.map((alert, index) => (
            <div key={index} className="flex items-start gap-3 p-4 rounded-lg border bg-card">
              {getAlertIcon(alert.type)}
              <div className="flex-1">
                <p className="text-elderly-base text-foreground mb-1">
                  {alert.message}
                </p>
                <p className="text-sm text-muted-foreground">
                  {alert.action}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Button 
            size="lg" 
            variant="outline" 
            className="touch-friendly text-elderly-base flex-1"
          >
            <Heart className="mr-2 h-5 w-5" />
            Update Health Info
          </Button>
          
          <Button 
            size="lg" 
            variant="outline" 
            className="touch-friendly text-elderly-base flex-1"
          >
            <Users className="mr-2 h-5 w-5" />
            Share with Family
          </Button>
        </div>

        {/* Help Section */}
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
          <p className="text-elderly-base text-primary-foreground">
            <strong>Need Help?</strong> You can always say "What can I say?" to get voice command suggestions, 
            or ask about any of these health metrics during your conversations.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}