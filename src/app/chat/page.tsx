"use client"

import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Send, Sparkles, Loader2 } from "lucide-react"
import { useState } from "react"
import { cn } from "@/lib/utils"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  sources?: Array<{
    documentId: string
    fileName: string
    chunkText: string
    score: number
  }>
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const query = input.trim()
    setInput("")
    setIsLoading(true)

    try {
      // Step 1: Retrieve relevant documents automatically using semantic search
      const searchResponse = await fetch("/api/search", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          topK: 5, // Get top 5 most relevant chunks
        }),
      })

      if (!searchResponse.ok) {
        throw new Error("Failed to retrieve documents")
      }

      const searchData = await searchResponse.json()
      const results = searchData.results || []

      // Step 2: Extract relevant chunks and prepare sources
      const sources = results.flatMap((result: any) =>
        (result.chunks || []).slice(0, 2).map((chunk: any) => ({
          documentId: result.documentId,
          fileName: result.fileName,
          chunkText: chunk.text,
          score: chunk.score || result.bestScore || 0,
        }))
      )

      // Step 3: Prepare context from retrieved chunks
      const context = sources
        .map((source) => `[${source.fileName}]: ${source.chunkText}`)
        .join("\n\n")

      // Step 4: Generate answer using RAG (TODO: Implement actual LLM call)
      // For now, create a response based on the retrieved context
      let answer = ""
      if (sources.length > 0) {
        answer = `Based on the retrieved documents, I found relevant information. Here's what I found:\n\n${context.substring(0, 500)}${context.length > 500 ? "..." : ""}\n\n[Note: Full RAG answer generation will be implemented here using the retrieved context]`
      } else {
        answer = "I couldn't find any relevant documents in your collection that match your query. Try rephrasing your question or make sure you have uploaded relevant documents."
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: answer,
        timestamp: new Date(),
        sources: sources.length > 0 ? sources : undefined,
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Chat error:", error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Sorry, I encountered an error while processing your question. Please try again.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 flex flex-col container px-4 py-6 lg:px-8 max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <MessageCircle className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-foreground">Chat with Documents</h1>
              <p className="text-muted-foreground">Ask questions about your documents using RAG-powered AI</p>
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-h-0 max-w-4xl mx-auto w-full">
            <Card className="flex-1 flex flex-col min-h-0">
              <CardHeader className="shrink-0 border-b">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <CardTitle>Conversation</CardTitle>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  Ask questions about your documents. The AI will automatically find and use the most relevant documents to answer.
                </p>
              </CardHeader>

              {/* Messages Area */}
              <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                      <MessageCircle className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Start a conversation</h3>
                    <p className="text-sm text-muted-foreground max-w-md mb-6">
                      Ask questions about your documents. The AI will automatically retrieve the most relevant documents
                      from your collection and use them to provide accurate answers using RAG (Retrieval Augmented Generation).
                    </p>
                    <div className="grid gap-2 w-full max-w-md">
                      <Button
                        variant="outline"
                        className="justify-start text-left h-auto py-3"
                        onClick={() => setInput("What documents do I have?")}
                      >
                        <span className="text-sm">💡 What documents do I have?</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="justify-start text-left h-auto py-3"
                        onClick={() => setInput("Summarize the latest documents")}
                      >
                        <span className="text-sm">📄 Summarize the latest documents</span>
                      </Button>
                      <Button
                        variant="outline"
                        className="justify-start text-left h-auto py-3"
                        onClick={() => setInput("Find information about...")}
                      >
                        <span className="text-sm">🔍 Find information about...</span>
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((message) => (
                      <div
                        key={message.id}
                        className={cn(
                          "flex gap-4",
                          message.role === "user" ? "justify-end" : "justify-start"
                        )}
                      >
                        {message.role === "assistant" && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <Sparkles className="h-4 w-4 text-primary" />
                          </div>
                        )}
                        <div
                          className={cn(
                            "flex flex-col gap-2 max-w-[80%]",
                            message.role === "user" ? "items-end" : "items-start"
                          )}
                        >
                          <div
                            className={cn(
                              "rounded-lg px-4 py-3",
                              message.role === "user"
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted text-foreground"
                            )}
                          >
                            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          </div>
                          {message.sources && message.sources.length > 0 && (
                            <div className="w-full space-y-2">
                              <p className="text-xs text-muted-foreground font-medium">Sources:</p>
                              {message.sources.map((source, idx) => (
                                <Card key={idx} className="p-3 bg-accent/50">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                      <p className="text-xs font-medium text-foreground truncate">
                                        {source.fileName}
                                      </p>
                                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                        {source.chunkText}
                                      </p>
                                    </div>
                                    <Badge variant="secondary" className="text-xs shrink-0">
                                      {Math.round(source.score * 100)}%
                                    </Badge>
                                  </div>
                                </Card>
                              ))}
                            </div>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </span>
                        </div>
                        {message.role === "user" && (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <MessageCircle className="h-4 w-4 text-primary" />
                          </div>
                        )}
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex gap-4 justify-start">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <Sparkles className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="rounded-lg bg-muted px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                              <span className="text-sm text-muted-foreground">Thinking...</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </CardContent>

              {/* Input Area */}
              <div className="border-t p-4 shrink-0">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <Textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="Ask a question about your documents... (Press Enter to send, Shift+Enter for new line)"
                      className="min-h-[60px] max-h-[200px] resize-none"
                      rows={2}
                    />
                  </div>
                  <Button
                    onClick={handleSend}
                    disabled={!input.trim() || isLoading}
                    size="lg"
                    className="shrink-0"
                  >
                    {isLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  The AI will automatically find and use the most relevant documents from your collection
                </p>
              </div>
            </Card>
          </div>
      </main>
    </div>
  )
}
