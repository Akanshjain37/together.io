import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Mic, Phone } from "lucide-react"

export function PatientOverviewCard() {
  return (
    <Card className="gentle-transition hover:shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-6">
          <Avatar className="h-32 w-32 border-4 border-primary/20">
            <AvatarImage src="/placeholder.svg" alt="Patient photo" />
            <AvatarFallback className="text-elderly-xl font-semibold bg-primary/10 text-primary">
              MJ
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 space-y-3">
            <div className="flex items-center gap-3">
              <h2 className="text-elderly-2xl font-semibold text-foreground">
                Margaret Johnson
              </h2>
              <div className="status-indicator status-good" title="Feeling well today"></div>
            </div>
            
            <p className="text-elderly-base text-muted-foreground leading-relaxed">
              Last conversation: Margaret mentioned feeling much better after her morning walk. 
              She's been taking her medications regularly and enjoyed a video call with her grandson yesterday.
            </p>
            
            <div className="flex gap-3 pt-2">
              <Button 
                size="lg" 
                className="touch-friendly text-elderly-base font-medium px-8 bg-primary hover:bg-primary/90"
              >
                <Mic className="mr-2 h-5 w-5" />
                Start Conversation
              </Button>
              
              <Button 
                variant="outline" 
                size="lg" 
                className="touch-friendly text-elderly-base border-2"
              >
                <Phone className="mr-2 h-5 w-5" />
                Emergency Contact
              </Button>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  )
}