import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { useState } from "react"

export function PatientOnboardSection() {
  const [patientInfo, setPatientInfo] = useState({
    name: "",
    age: "",
    emergencyContact: "",
    medicalConditions: "",
    medications: "",
    allergies: "",
    notes: ""
  })

  const handleInputChange = (field: string, value: string) => {
    setPatientInfo(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    // For now, just show alert since no backend
    alert("Patient information saved locally!")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Patient Information</h2>
        <p className="text-muted-foreground">
          Enter general information about the patient. This is typically completed by family members or relatives.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="patient-name">Full Name</Label>
              <Input
                id="patient-name"
                value={patientInfo.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Enter patient's full name"
              />
            </div>
            <div>
              <Label htmlFor="patient-age">Age</Label>
              <Input
                id="patient-age"
                type="number"
                value={patientInfo.age}
                onChange={(e) => handleInputChange("age", e.target.value)}
                placeholder="Enter age"
              />
            </div>
            <div>
              <Label htmlFor="emergency-contact">Emergency Contact</Label>
              <Input
                id="emergency-contact"
                value={patientInfo.emergencyContact}
                onChange={(e) => handleInputChange("emergencyContact", e.target.value)}
                placeholder="Name and phone number"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Medical Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="medical-conditions">Medical Conditions</Label>
              <Textarea
                id="medical-conditions"
                value={patientInfo.medicalConditions}
                onChange={(e) => handleInputChange("medicalConditions", e.target.value)}
                placeholder="List any known medical conditions"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="medications">Current Medications</Label>
              <Textarea
                id="medications"
                value={patientInfo.medications}
                onChange={(e) => handleInputChange("medications", e.target.value)}
                placeholder="List current medications and dosages"
                rows={3}
              />
            </div>
            <div>
              <Label htmlFor="allergies">Allergies</Label>
              <Textarea
                id="allergies"
                value={patientInfo.allergies}
                onChange={(e) => handleInputChange("allergies", e.target.value)}
                placeholder="List any known allergies"
                rows={2}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={patientInfo.notes}
            onChange={(e) => handleInputChange("notes", e.target.value)}
            placeholder="Any additional information about the patient's needs, preferences, or special instructions"
            rows={4}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} className="px-8">
          Save Patient Information
        </Button>
      </div>
    </div>
  )
}