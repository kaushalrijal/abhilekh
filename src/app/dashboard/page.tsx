"use client"

import { useEffect, useState } from "react"
import { Header } from "@/components/header"
import { StatsCard } from "@/components/stats-card"
import { RecentActivity } from "@/components/recent-activity"
import { QuickSearch } from "@/components/quick-search"
import { FileText, Upload, Search, TrendingUp } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface Stats {
  documents: {
    total: number
    recent: number
    processing: number
    completed: number
    failed: number
    trend: number
  }
  searches: {
    total: number
    recent: number
  }
  recentActivity: Array<{
    id: string
    fileName: string
    fileType: string
    ocrStatus: string
    createdAt: string
    department: string | null
    documentType: string | null
  }>
  pinecone: {
    totalVectors: number
    dimension: number
  } | null
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/stats")
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container px-4 py-8 lg:px-8 max-w-7xl mx-auto">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded"></div>
              ))}
            </div>
          </div>
        </main>
      </div>
    )
  }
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
            value={stats?.documents.total.toString() || "0"}
            description="Across all departments"
            icon={FileText}
            trend={stats?.documents.trend ? { value: `${stats.documents.trend}%`, positive: stats.documents.trend > 0 } : undefined}
          />
          <StatsCard
            title="Recently Uploaded"
            value={stats?.documents.recent.toString() || "0"}
            description="Last 7 days"
            icon={Upload}
            trend={stats?.documents.recent > 0 ? { value: "Active", positive: true } : undefined}
          />
          <StatsCard
            title="Total Searches"
            value={stats?.searches.recent.toString() || "0"}
            description="This month"
            icon={Search}
            trend={stats?.searches.total > 0 ? { value: "Active", positive: true } : undefined}
          />
          <StatsCard
            title="Processing Status"
            value={stats?.documents.completed.toString() || "0"}
            description={`${stats?.documents.processing || 0} processing`}
            icon={TrendingUp}
            trend={{ value: `${stats?.documents.completed || 0} done`, positive: true }}
          />
        </div>

        {/* Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <RecentActivity activity={stats?.recentActivity || []} />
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
                  <span className="text-sm text-muted-foreground">Vector Database</span>
                  <Badge variant="default" className="bg-success/10 text-success hover:bg-success/10">
                    <span className="h-2 w-2 rounded-full bg-success mr-1.5" />
                    {stats?.pinecone ? `${stats.pinecone.totalVectors} vectors` : "Ready"}
                  </Badge>
                </div>
                {stats?.documents.failed > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Failed Documents</span>
                    <Badge variant="destructive">
                      {stats.documents.failed}
                    </Badge>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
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
