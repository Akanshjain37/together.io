import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PatientOnboardSection } from "@/components/PatientOnboardSection"
import { CaregiverSection } from "@/components/CaregiverSection"
import { Users, Heart } from "lucide-react"

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Care Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage patient information and caregiver activities
          </p>
        </div>

        <Tabs defaultValue="patient" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 lg:w-400">
            <TabsTrigger value="patient" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Patient Onboard
            </TabsTrigger>
            <TabsTrigger value="caregiver" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Caregiver
            </TabsTrigger>
          </TabsList>

          <TabsContent value="patient">
            <PatientOnboardSection />
          </TabsContent>

          <TabsContent value="caregiver">
            <CaregiverSection />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}