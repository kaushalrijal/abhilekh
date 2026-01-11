"use client"

import { Header } from "@/components/header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { MessageCircle, Send, FileText, Sparkles, Loader2, X } from "lucide-react"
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

interface SelectedFile {
  id: string
  fileName: string
  fileType: string
  department: string | null
  documentType: string | null
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState<SelectedFile[]>([])
  const [showFileSelector, setShowFileSelector] = useState(false)

  const handleSend = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    // TODO: Implement actual RAG functionality
    // For now, just simulate a response
    setTimeout(() => {
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "This is a placeholder response. RAG functionality will be implemented here.",
        timestamp: new Date(),
        sources: selectedFiles.length > 0
          ? [
              {
                documentId: selectedFiles[0].id,
                fileName: selectedFiles[0].fileName,
                chunkText: "Sample chunk text from document...",
                score: 0.95,
              },
            ]
          : undefined,
      }
      setMessages((prev) => [...prev, assistantMessage])
      setIsLoading(false)
    }, 1000)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const removeSelectedFile = (fileId: string) => {
    setSelectedFiles((prev) => prev.filter((f) => f.id !== fileId))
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

        <div className="flex-1 flex gap-6 min-h-0">
          {/* File Selector Sidebar */}
          <aside className={cn(
            "hidden lg:block w-80 shrink-0 transition-all",
            showFileSelector && "lg:block"
          )}>
            <Card className="h-full flex flex-col">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Document Context
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 lg:hidden"
                    onClick={() => setShowFileSelector(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto space-y-4">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Select documents to include in the chat context. The AI will use these files to answer your questions.
                  </p>
                  
                  {selectedFiles.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-foreground">Selected Files ({selectedFiles.length})</p>
                      {selectedFiles.map((file) => (
                        <Card key={file.id} className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{file.fileName}</p>
                              <div className="flex gap-2 mt-1">
                                {file.department && (
                                  <Badge variant="secondary" className="text-xs">
                                    {file.department}
                                  </Badge>
                                )}
                                {file.documentType && (
                                  <Badge variant="secondary" className="text-xs">
                                    {file.documentType}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0"
                              onClick={() => removeSelectedFile(file.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      // TODO: Open file selector modal
                      console.log("Open file selector")
                    }}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Add Documents
                  </Button>
                </div>

                {selectedFiles.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No documents selected. Add documents to provide context for the AI.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </aside>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col min-w-0">
            <Card className="flex-1 flex flex-col min-h-0">
              <CardHeader className="shrink-0 border-b">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <CardTitle>Conversation</CardTitle>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="lg:hidden"
                    onClick={() => setShowFileSelector(true)}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Files
                  </Button>
                </div>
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
                      Ask questions about your documents. The AI will use RAG (Retrieval Augmented Generation) to provide
                      accurate answers based on your document content.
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
                      className="min-h-[60px] max-h-[200px] resize-none pr-12"
                      rows={2}
                    />
                    {selectedFiles.length > 0 && (
                      <div className="absolute top-2 right-2">
                        <Badge variant="secondary" className="text-xs">
                          {selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""}
                        </Badge>
                      </div>
                    )}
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
                  {selectedFiles.length > 0
                    ? `Chatting with ${selectedFiles.length} document${selectedFiles.length > 1 ? "s" : ""}`
                    : "Select documents from the sidebar to provide context"}
                </p>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Mobile File Selector Overlay */}
      {showFileSelector && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setShowFileSelector(false)} />
          <div className="absolute right-0 top-0 h-full w-80 bg-background border-l shadow-lg">
            <Card className="h-full flex flex-col rounded-none border-0">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Document Context
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowFileSelector(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto space-y-4">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Select documents to include in the chat context.
                  </p>
                  
                  {selectedFiles.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-foreground">Selected Files ({selectedFiles.length})</p>
                      {selectedFiles.map((file) => (
                        <Card key={file.id} className="p-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate">{file.fileName}</p>
                              <div className="flex gap-2 mt-1">
                                {file.department && (
                                  <Badge variant="secondary" className="text-xs">
                                    {file.department}
                                  </Badge>
                                )}
                                {file.documentType && (
                                  <Badge variant="secondary" className="text-xs">
                                    {file.documentType}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0"
                              onClick={() => removeSelectedFile(file.id)}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      // TODO: Open file selector modal
                      console.log("Open file selector")
                    }}
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Add Documents
                  </Button>
                </div>

                {selectedFiles.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-8 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-3">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                      No documents selected. Add documents to provide context for the AI.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
