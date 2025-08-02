import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Upload, Search, Clock, Smile, Meh, Frown } from "lucide-react"

export function ConversationHistorySection() {
  const [searchTerm, setSearchTerm] = useState("")

  const conversations = [
    {
      date: "Today, 2:30 PM",
      duration: "8 minutes",
      mood: "happy",
      summary: "Margaret discussed her morning walk and medication routine. She felt energetic and mentioned enjoying her breakfast.",
      topics: ["Exercise", "Medication", "Mood"]
    },
    {
      date: "Yesterday, 10:15 AM", 
      duration: "12 minutes",
      mood: "neutral",
      summary: "Check-in about sleep quality and upcoming doctor appointment. Margaret had some concerns about her blood pressure.",
      topics: ["Sleep", "Appointments", "Health Concerns"]
    },
    {
      date: "Dec 28, 4:45 PM",
      duration: "15 minutes", 
      mood: "concerned",
      summary: "Margaret felt dizzy after standing up quickly. Discussed hydration and when to contact the doctor.",
      topics: ["Symptoms", "Hydration", "Safety"]
    },
    {
      date: "Dec 27, 11:20 AM",
      duration: "6 minutes",
      mood: "happy", 
      summary: "Brief check-in. Margaret was excited about her grandson's visit planned for the weekend.",
      topics: ["Family", "Social", "Mood"]
    }
  ]

  const getMoodIcon = (mood: string) => {
    switch (mood) {
      case 'happy': return <Smile className="h-5 w-5 text-success" />
      case 'neutral': return <Meh className="h-5 w-5 text-warning" />
      case 'concerned': return <Frown className="h-5 w-5 text-destructive" />
      default: return <Meh className="h-5 w-5 text-muted-foreground" />
    }
  }

  const filteredConversations = conversations.filter(conv =>
    conv.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
    conv.topics.some(topic => topic.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-elderly-xl">
          <MessageCircle className="h-6 w-6 text-primary" />
          Past Conversations
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Upload Summary */}
        <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-primary/50 gentle-transition">
          <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <h4 className="text-elderly-lg font-medium mb-2">
            Upload Family Summary
          </h4>
          <p className="text-elderly-base text-muted-foreground mb-4">
            Share conversation notes from family visits
          </p>
          <Button size="lg" variant="outline" className="touch-friendly text-elderly-base">
            <Upload className="mr-2 h-4 w-4" />
            Upload Summary
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 text-elderly-base h-12"
          />
        </div>

        {/* Conversation Timeline */}
        <div className="space-y-4">
          <h4 className="text-elderly-lg font-medium">Recent Conversations</h4>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredConversations.map((conversation, index) => (
              <div key={index} className="border rounded-lg p-4 bg-card hover:bg-muted/50 gentle-transition">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getMoodIcon(conversation.mood)}
                    <div>
                      <p className="text-elderly-base font-medium">
                        {conversation.date}
                      </p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{conversation.duration}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <p className="text-elderly-base text-foreground mb-3 leading-relaxed">
                  {conversation.summary}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  {conversation.topics.map((topic, topicIndex) => (
                    <Badge key={topicIndex} variant="secondary" className="text-sm">
                      {topic}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-accent/10 border border-accent/20 rounded-lg p-4">
          <p className="text-elderly-base text-accent-foreground">
            <strong>Family Members:</strong> You can email conversation summaries to 
            help keep everyone informed about Margaret's wellbeing.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}