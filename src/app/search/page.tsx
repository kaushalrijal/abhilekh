"use client"

import { Header } from "@/components/header"
import { SearchBar } from "@/components/search-bar"
import { SearchFilters } from "@/components/search-filters"
import { SearchResultCard } from "@/components/search-result-card"
import { SearchEmptyState } from "@/components/search-empty-state"
import { Suspense, useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Lightbulb } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Mock data for demonstration
const mockResults = [
  {
    id: "1",
    title: "Annual Budget Report 2025.pdf",
    snippet:
      "This comprehensive budget report outlines the financial planning and allocation for fiscal year 2025, including departmental budgets and projected expenses...",
    department: "Finance",
    documentType: "Report",
    uploadDate: "2025-01-05",
    confidence: 0.92,
    matchedTerms: ["budget", "2025", "financial"],
  },
  {
    id: "2",
    title: "Q1 Budget Approval Document.pdf",
    snippet:
      "Budget approval request for the first quarter operations. This document contains detailed breakdown of requested funds and justification for budget increases...",
    department: "Operations",
    documentType: "Form",
    uploadDate: "2025-01-03",
    confidence: 0.87,
    matchedTerms: ["budget", "approval", "Q1"],
  },
  {
    id: "3",
    title: "Department Budget Guidelines.pdf",
    snippet:
      "Official guidelines for preparing and submitting departmental budget proposals. Includes templates, timelines, and approval processes...",
    department: "Finance",
    documentType: "Policy",
    uploadDate: "2024-12-15",
    confidence: 0.78,
    matchedTerms: ["budget", "guidelines"],
  },
  {
    id: "4",
    title: "Budget Amendment Request - March 2025.pdf",
    snippet:
      "Request for budget amendment to accommodate unforeseen expenses in the IT infrastructure upgrade project...",
    department: "IT",
    documentType: "Form",
    uploadDate: "2025-01-08",
    confidence: 0.75,
    matchedTerms: ["budget", "amendment"],
  },
]

export  function SearchContent() {
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [results, setResults] = useState<typeof mockResults>([])

  // Handle URL query parameter
  useEffect(() => {
    const query = searchParams.get("q")
    if (query) {
      setSearchQuery(query)
      handleSearch(query)
    }
  }, [searchParams])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setIsSearching(true)
    setHasSearched(true)

    // Simulate search delay
    setTimeout(() => {
      setResults(mockResults)
      setIsSearching(false)
    }, 800)
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-foreground mb-2">Search Documents</h1>
        <p className="text-muted-foreground">Find documents using semantic search powered by AI</p>
      </div>

      <div className="mb-8">
        <SearchBar initialQuery={searchQuery} onSearch={handleSearch} isSearching={isSearching} />
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <SearchFilters />
        </aside>

        <div className="lg:col-span-3">
          {!hasSearched ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
                    <Lightbulb className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle>Search Tips</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>
                      Search by meaning, not just keywords - try "budget approval documents from last quarter"
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>The system understands both Nepali and English queries</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Use filters on the left to narrow down results by department, type, or date</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary mt-0.5">•</span>
                    <span>Results are ranked by relevance - higher percentage means better match</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          ) : (
            <>
              {results.length > 0 ? (
                <>
                  <div className="mb-6">
                    <p className="text-sm text-muted-foreground">
                      Found <span className="font-semibold text-foreground">{results.length}</span> documents for{" "}
                      <span className="font-semibold text-foreground">{`"${searchQuery}"`}</span>
                    </p>
                  </div>
                  <div className="space-y-4">
                    {results.map((result) => (
                      <SearchResultCard key={result.id} {...result} />
                    ))}
                  </div>
                </>
              ) : (
                <SearchEmptyState query={searchQuery} />
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}

export default function SearchPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container px-4 py-8 lg:px-8 max-w-7xl mx-auto">
        <Suspense fallback={null}>
          <SearchContent />
        </Suspense>
      </main>
    </div>
  )
}
