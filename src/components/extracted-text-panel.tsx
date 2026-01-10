"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Copy, Check, FileText, Sparkles } from "lucide-react"

interface ExtractedTextPanelProps {
  extractedText: string
  highlights?: Array<{
    text: string
    reason: string
  }>
}

export function ExtractedTextPanel({ extractedText, highlights = [] }: ExtractedTextPanelProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(extractedText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <Tabs defaultValue="text" className="w-full">
          <div className="flex items-center justify-between">
            <TabsList>
              <TabsTrigger value="text" className="text-sm">
                <FileText className="h-4 w-4 mr-2" />
                Extracted Text
              </TabsTrigger>
              {highlights.length > 0 && (
                <TabsTrigger value="highlights" className="text-sm">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Highlights
                </TabsTrigger>
              )}
            </TabsList>
            <Button variant="ghost" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>

          <Separator className="mt-4" />

          <CardContent className="px-0 pb-0">
            <TabsContent value="text" className="mt-4">
              <div className="max-h-[calc(100vh-24rem)] overflow-y-auto rounded-md bg-muted/30 p-4">
                <pre className="text-sm text-foreground whitespace-pre-wrap font-sans leading-relaxed">
                  {extractedText}
                </pre>
              </div>
            </TabsContent>

            {highlights.length > 0 && (
              <TabsContent value="highlights" className="mt-4">
                <div className="max-h-[calc(100vh-24rem)] overflow-y-auto space-y-4">
                  {highlights.map((highlight, index) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <p className="text-sm text-foreground mb-2 leading-relaxed">{`"${highlight.text}"`}</p>
                        <Separator className="my-2" />
                        <div className="flex items-start gap-2">
                          <Badge variant="outline" className="text-xs">
                            Why this matched
                          </Badge>
                          <p className="text-xs text-muted-foreground flex-1">{highlight.reason}</p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            )}
          </CardContent>
        </Tabs>
      </CardHeader>
    </Card>
  )
}
