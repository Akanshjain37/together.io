import { PatientOverviewCard } from "@/components/PatientOverviewCard"
import { MedicalDocumentsSection } from "@/components/MedicalDocumentsSection"
import { ConversationHistorySection } from "@/components/ConversationHistorySection"
import { HealthStatusOverview } from "@/components/HealthStatusOverview"

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Welcome Header */}
        <div className="text-center py-6">
          <h1 className="text-elderly-2xl font-bold text-foreground mb-2">
            Welcome to Your Care Dashboard
          </h1>
          <p className="text-elderly-lg text-muted-foreground">
            Everything you need to stay connected and healthy
          </p>
        </div>

        {/* Patient Overview Section */}
        <section>
          <PatientOverviewCard />
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Medical Documents */}
          <section>
            <MedicalDocumentsSection />
          </section>

          {/* Right Column - Conversation History */}
          <section>
            <ConversationHistorySection />
          </section>
        </div>

        {/* Health Status Overview - Full Width */}
        <section>
          <HealthStatusOverview />
        </section>
      </div>
    </div>
  )
}