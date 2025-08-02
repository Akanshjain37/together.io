import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Cross, Upload, Folder, FileText, Image, FileCheck } from "lucide-react"

export function MedicalDocumentsSection() {
  const [dragOver, setDragOver] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  const recentUploads = [
    { name: "Blood Test Results - Dec 2024.pdf", date: "2 days ago", type: "pdf", status: "processed" },
    { name: "Prescription - Dr. Smith.jpg", date: "1 week ago", type: "image", status: "processed" },
    { name: "MRI Scan Report.pdf", date: "2 weeks ago", type: "pdf", status: "processing" },
  ]

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    // Simulate upload
    setUploading(true)
    setUploadProgress(0)
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval)
          setUploading(false)
          return 100
        }
        return prev + 10
      })
    }, 200)
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-elderly-xl">
          <Cross className="h-6 w-6 text-primary" />
          Medical Records
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
            dragOver 
              ? 'border-primary bg-primary/5' 
              : 'border-muted-foreground/25 hover:border-primary/50'
          }`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-elderly-lg font-medium mb-2">
            Drop medical documents here
          </h3>
          <p className="text-elderly-base text-muted-foreground mb-4">
            Or click to browse your files
          </p>
          
          <Button 
            size="lg" 
            variant="outline" 
            className="touch-friendly text-elderly-base mb-4"
          >
            <Folder className="mr-2 h-5 w-5" />
            Browse Files
          </Button>
          
          <p className="text-sm text-muted-foreground">
            Supported: PDF, JPG, PNG, DOC files up to 10MB
          </p>
        </div>

        {/* Upload Progress */}
        {uploading && (
          <div className="space-y-2">
            <div className="flex justify-between text-elderly-base">
              <span>Uploading document...</span>
              <span>{uploadProgress}%</span>
            </div>
            <Progress value={uploadProgress} className="h-2" />
          </div>
        )}

        {/* Recent Uploads */}
        <div className="space-y-3">
          <h4 className="text-elderly-lg font-medium">Recent Uploads</h4>
          
          {recentUploads.map((file, index) => (
            <div key={index} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-muted/50 gentle-transition">
              {file.type === 'pdf' ? (
                <FileText className="h-6 w-6 text-destructive" />
              ) : (
                <Image className="h-6 w-6 text-accent" />
              )}
              
              <div className="flex-1 min-w-0">
                <p className="text-elderly-base font-medium truncate">
                  {file.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {file.date}
                </p>
              </div>
              
              {file.status === 'processed' ? (
                <FileCheck className="h-5 w-5 text-success" />
              ) : (
                <div className="h-5 w-5 border-2 border-accent border-t-transparent rounded-full animate-spin" />
              )}
            </div>
          ))}
        </div>

        {/* Information Notice */}
        <div className="bg-info/10 border border-info/20 rounded-lg p-4">
          <p className="text-elderly-base text-info-foreground">
            <strong>Privacy Note:</strong> We use secure text extraction to help our voice assistant 
            understand your medical information better during conversations.
          </p>
        </div>
      </CardContent>
    </Card>
  )
}