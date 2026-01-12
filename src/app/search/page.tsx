"use client"

import { Header } from "@/components/header"
import { SearchBar } from "@/components/search-bar"
// import { SearchFilters } from "@/components/search-filters"
import { SearchResultCard } from "@/components/search-result-card"
import { SearchEmptyState } from "@/components/search-empty-state"
import { Suspense, useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { Lightbulb, AlertCircle, Loader2 } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface SearchResult {
  documentId: string
  fileName: string
  fileType: string
  fileUrl: string
  department: string | null
  documentType: string | null
  createdAt: string
  chunks: Array<{
    chunkIndex: number
    text: string
    score: number
  }>
  bestScore: number
  relevantChunks: number
}

export function SearchContent() {
  const searchParams = useSearchParams()
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(false)
  const [results, setResults] = useState<SearchResult[]>([])
  const [error, setError] = useState<string | null>(null)

  // Handle URL query parameter
  useEffect(() => {
    const query = searchParams.get("q")
    if (query) {
      setSearchQuery(query)
      handleSearch(query)
    }
  }, [searchParams])

  const handleSearch = async (query: string) => {
    setSearchQuery(query)
    setIsSearching(true)
    setHasSearched(true)
    setError(null)

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ query, topK: 20 }),
      })

      if (!response.ok) {
        throw new Error("Search failed")
      }

      const data = await response.json()
      console.log(data)
      setResults(data.results || [])
    } catch (err) {
      console.error("Search error:", err)
      setError("Failed to search. Please try again.")
      setResults([])
    } finally {
      setIsSearching(false)
    }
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


        <div className="lg:col-span-4">
          {isSearching ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <p className="text-muted-foreground">Searching documents...</p>
            </div>
          ) : !hasSearched ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 shrink-0">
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
          ) : error ? (
            <Card className="border-destructive">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 text-destructive">
                  <AlertCircle className="h-5 w-5" />
                  <p>{error}</p>
                </div>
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
                      <SearchResultCard
                        key={result.documentId}
                        id={result.documentId}
                        title={result.fileName}
                        snippet={result.chunks[0]?.text.substring(0, 200) || ""}
                        department={result.department || ""}
                        documentType={result.documentType || ""}
                        uploadDate={new Date(result.createdAt).toLocaleDateString()}
                        confidence={result.bestScore}
                        matchedTerms={[]}
                      />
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
