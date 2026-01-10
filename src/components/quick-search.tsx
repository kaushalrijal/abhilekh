"use client"

import type React from "react"
import { useState } from "react"
import { Search } from "lucide-react"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export function QuickSearch() {
  const [query, setQuery] = useState("")
  const router = useRouter()

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`)
    }
  }

  return (
    <form onSubmit={handleSearch} className="w-full">
      <InputGroup className="h-14">
        <InputGroupAddon align="inline-start">
          <Search className="h-5 w-5" />
        </InputGroupAddon>
        <InputGroupInput
          type="text"
          placeholder="Search documents by meaning... (supports Nepali and English)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="text-base"
        />
        <Button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 z-10" disabled={!query.trim()}>
          Search
        </Button>
      </InputGroup>
    </form>
  )
}
