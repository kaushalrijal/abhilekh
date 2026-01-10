import { Empty, EmptyMedia, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent } from "@/components/ui/empty"
import { Button } from "@/components/ui/button"
import { Upload, FileText, Search } from "lucide-react"
import Link from "next/link"

interface EmptyStateProps {
  query?: string
}

export function SearchEmptyState({ query }: EmptyStateProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Search className="h-8 w-8" />
        </EmptyMedia>
        <EmptyTitle>No documents found</EmptyTitle>
        <EmptyDescription>
          {query
            ? `We couldn't find any documents matching "${query}". Try adjusting your search terms or filters.`
            : "Enter a search query to find documents by meaning or content"}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <div className="flex flex-col sm:flex-row gap-3">
          <Button variant="outline" asChild>
            <Link href="/upload">
              <Upload className="h-4 w-4 mr-2" />
              Upload Documents
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard">
              <FileText className="h-4 w-4 mr-2" />
              View Dashboard
            </Link>
          </Button>
        </div>
      </EmptyContent>
    </Empty>
  )
}