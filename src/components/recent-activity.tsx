import { Card } from "@/components/ui/card"
import { Item, ItemMedia, ItemContent, ItemTitle, ItemDescription, ItemActions } from "@/components/ui/item"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Search, Upload, Clock } from "lucide-react"
import { cn } from "@/lib/utils"

interface Activity {
  id: string
  type: "upload" | "search"
  title: string
  description: string
  timestamp: string
  user: string
}

const mockActivities: Activity[] = [
  {
    id: "1",
    type: "upload",
    title: "Annual Report 2025.pdf",
    description: "Uploaded by Operations Team",
    timestamp: "2 minutes ago",
    user: "JD",
  },
  {
    id: "2",
    type: "search",
    title: 'Searched "budget approval"',
    description: "5 documents found",
    timestamp: "15 minutes ago",
    user: "SM",
  },
  {
    id: "3",
    type: "upload",
    title: "Invoice_March_2025.pdf",
    description: "Uploaded by Finance Team",
    timestamp: "1 hour ago",
    user: "RK",
  },
  {
    id: "4",
    type: "search",
    title: 'Searched "employee contract"',
    description: "3 documents found",
    timestamp: "2 hours ago",
    user: "AP",
  },
  {
    id: "5",
    type: "upload",
    title: "Policy_Update_Q1.pdf",
    description: "Uploaded by HR Department",
    timestamp: "3 hours ago",
    user: "LM",
  },
]

export function RecentActivity() {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Recent Activity</h3>
        <Clock className="h-5 w-5 text-muted-foreground" />
      </div>
      <div className="space-y-1">
        {mockActivities.map((activity) => (
          <Item key={activity.id}>
            <ItemMedia>
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg",
                  activity.type === "upload" ? "bg-primary/10" : "bg-accent",
                )}
              >
                {activity.type === "upload" ? (
                  <Upload className="h-5 w-5 text-primary" />
                ) : (
                  <Search className="h-5 w-5 text-accent-foreground" />
                )}
              </div>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{activity.title}</ItemTitle>
              <ItemDescription>
                {activity.description} • {activity.timestamp}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Avatar className="h-8 w-8">
                <AvatarFallback className="text-xs">{activity.user}</AvatarFallback>
              </Avatar>
            </ItemActions>
          </Item>
        ))}
      </div>
    </Card>
  )
}
