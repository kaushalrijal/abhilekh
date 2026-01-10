"use client"

import type React from "react"
import { useState } from "react"
import { Search, Loader2 } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Button } from "@/components/ui/button"

interface SearchBarProps {
  initialQuery?: string
  onSearch?: (query: string) => void
  isSearching?: boolean
}

export function SearchBar({ initialQuery = "", onSearch, isSearching = false }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      onSearch?.(query)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <InputGroup className="h-14">
        <InputGroupAddon align="inline-start">
          <Search className="h-5 w-5" />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          placeholder="Search by meaning, keywords, or document content... (supports Nepali and English)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="text-base"
        />
        <Button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 h-10 z-10"
          disabled={!query.trim() || isSearching}
        >
          {isSearching ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Searching...
            </>
          ) : (
            "Search"
          )}
        </Button>
      </InputGroup>
    </form>
  )
}
