import { Header } from "@/components/header"
import { StatsCard } from "@/components/stats-card"
import { RecentActivity } from "@/components/recent-activity"
import { QuickSearch } from "@/components/quick-search"
import { FileText, Upload, Search, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 lg:px-8 max-w-7xl mx-auto">
        {/* Hero Section with Search */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-foreground mb-2 text-balance">Document Intelligence & Search</h1>
          <p className="text-muted-foreground mb-6">Find documents instantly with semantic search powered by OCR</p>
          <QuickSearch />
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatsCard
            title="Total Documents"
            value="1,247"
            description="Across all departments"
            icon={FileText}
            trend={{ value: "12%", positive: true }}
          />
          <StatsCard
            title="Recently Uploaded"
            value="38"
            description="Last 7 days"
            icon={Upload}
            trend={{ value: "8%", positive: true }}
          />
          <StatsCard
            title="Total Searches"
            value="2,854"
            description="This month"
            icon={Search}
            trend={{ value: "23%", positive: true }}
          />
          <StatsCard
            title="Avg. Search Time"
            value="0.8s"
            description="Response time"
            icon={TrendingUp}
            trend={{ value: "15%", positive: true }}
          />
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentActivity />
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button asChild className="w-full justify-start" size="lg">
                  <Link href="/upload">
                    <Upload className="h-5 w-5 mr-3" />
                    Upload Documents
                  </Link>
                </Button>
                <Button asChild variant="secondary" className="w-full justify-start" size="lg">
                  <Link href="/search">
                    <Search className="h-5 w-5 mr-3" />
                    Advanced Search
                  </Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">OCR Service</span>
                  <Badge variant="default" className="bg-success/10 text-success hover:bg-success/10">
                    <span className="h-2 w-2 rounded-full bg-success mr-1.5" />
                    Operational
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Search Engine</span>
                  <Badge variant="default" className="bg-success/10 text-success hover:bg-success/10">
                    <span className="h-2 w-2 rounded-full bg-success mr-1.5" />
                    Operational
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Storage</span>
                  <Badge variant="default" className="bg-success/10 text-success hover:bg-success/10">
                    <span className="h-2 w-2 rounded-full bg-success mr-1.5" />
                    Operational
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
