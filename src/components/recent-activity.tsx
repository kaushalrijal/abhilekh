import { Card } from "@/components/ui/card"
import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription } from "@/components/ui/item"
import { FileText, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface Document {
  id: string
  fileName: string
  fileType: string
  ocrStatus: string
  createdAt: string
  department: string | null
  documentType: string | null
}

interface RecentActivityProps {
  activity: Document[]
}

export function RecentActivity({ activity = [] }: RecentActivityProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case "PROCESSING":
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />
      case "FAILED":
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <FileText className="h-5 w-5 text-muted-foreground" />
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return <Badge className="bg-green-500/10 text-green-700 dark:text-green-400">Completed</Badge>
      case "PROCESSING":
        return <Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-400">Processing</Badge>
      case "FAILED":
        return <Badge variant="destructive">Failed</Badge>
      default:
        return <Badge variant="secondary">Pending</Badge>
    }
  }

  const formatTimestamp = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? "s" : ""} ago`
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`
    return date.toLocaleDateString()
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
        <Clock className="h-5 w-5 text-muted-foreground" />
      </div>
      {activity.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No recent activity</p>
          <p className="text-xs mt-1">Upload a document to get started</p>
        </div>
      ) : (
        <div className="space-y-1">
          {activity.map((doc) => (
            <Item key={doc.id}>
              <ItemMedia>
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  {getStatusIcon(doc.ocrStatus)}
                </div>
              </ItemMedia>
              <ItemContent>
                <ItemTitle className="truncate">{doc.fileName}</ItemTitle>
                <ItemDescription>
                  {doc.department && `${doc.department} • `}
                  {doc.documentType && `${doc.documentType} • `}
                  {formatTimestamp(doc.createdAt)}
                </ItemDescription>
              </ItemContent>
              <div className="ml-auto">{getStatusBadge(doc.ocrStatus)}</div>
            </Item>
          ))}
        </div>
      )}
    </Card>
  )
}
