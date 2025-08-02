import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Upload, Download, FileText, Trash2, Plus } from "lucide-react"
import { useState } from "react"

export function CaregiverSection() {
  const [careNotes, setCareNotes] = useState("")
  const [documents, setDocuments] = useState([
    { id: 1, name: "Medical_Report_2024.pdf", uploadDate: "2024-01-15", size: "2.3 MB" },
    { id: 2, name: "Treatment_Plan.docx", uploadDate: "2024-01-10", size: "1.8 MB" },
  ])

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      Array.from(files).forEach(file => {
        const newDoc = {
          id: Date.now() + Math.random(),
          name: file.name,
          uploadDate: new Date().toISOString().split('T')[0],
          size: `${(file.size / 1024 / 1024).toFixed(1)} MB`
        }
        setDocuments(prev => [...prev, newDoc])
      })
    }
  }

  const handleDownload = (docName: string) => {
    // Simulate download
    alert(`Downloading ${docName}...`)
  }

  const handleDelete = (docId: number) => {
    setDocuments(prev => prev.filter(doc => doc.id !== docId))
  }

  const handleSaveNotes = () => {
    alert("Care notes saved!")
    setCareNotes("")
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Caregiver Dashboard</h2>
        <p className="text-muted-foreground">
          Manage documents and record important care information.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Document Management
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="file-upload">Upload Documents</Label>
              <div className="mt-2">
                <Input
                  id="file-upload"
                  type="file"
                  multiple
                  onChange={handleFileUpload}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
              </div>
            </div>

            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.name}</TableCell>
                      <TableCell>{doc.uploadDate}</TableCell>
                      <TableCell>{doc.size}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDownload(doc.name)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(doc.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Care Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="care-notes">Add New Care Note</Label>
              <Textarea
                id="care-notes"
                value={careNotes}
                onChange={(e) => setCareNotes(e.target.value)}
                placeholder="Record observations, care actions, or important notes..."
                rows={6}
              />
            </div>
            <Button onClick={handleSaveNotes} className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Save Care Note
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Care Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="border-l-4 border-primary pl-4 py-2">
              <p className="font-medium">Medication administered - 2:00 PM</p>
              <p className="text-sm text-muted-foreground">Patient took prescribed medication with no adverse reactions</p>
              <p className="text-xs text-muted-foreground">Today</p>
            </div>
            <div className="border-l-4 border-green-500 pl-4 py-2">
              <p className="font-medium">Physical therapy session completed</p>
              <p className="text-sm text-muted-foreground">30-minute session focused on mobility exercises</p>
              <p className="text-xs text-muted-foreground">Yesterday</p>
            </div>
            <div className="border-l-4 border-blue-500 pl-4 py-2">
              <p className="font-medium">Doctor consultation scheduled</p>
              <p className="text-sm text-muted-foreground">Follow-up appointment booked for next week</p>
              <p className="text-xs text-muted-foreground">2 days ago</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}