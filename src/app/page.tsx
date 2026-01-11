import Link from "next/link"
import { FileText, Search, Upload, Zap, Shield, Globe, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { AuthButton } from "@/components/auth/auth-button"
import { hasEnvVars } from "@/lib/utils"
import { EnvVarWarning } from "@/components/auth/env-var-warning"
import { Suspense } from "react"
import { ThemeSwitcher } from "@/components/theme-switcher"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 lg:px-8 max-w-7xl mx-auto">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <FileText className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold text-foreground">DocuSearch</span>
          </Link>

          <nav className="flex items-center gap-4">
            <Link
              href="#features"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Features
            </Link>
            <Link
              href="#how-it-works"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              How It Works
            </Link>

            <div
              className="inline-block text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {!hasEnvVars ? (
                <EnvVarWarning />
              ) : (
                <Suspense fallback={<div className="h-8 w-20" />}>
                  <AuthButton />
                </Suspense>
              )}            </div>

              <div className="ml-2">
                <ThemeSwitcher />
              </div>

          </nav>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="container px-4 py-20 lg:px-8 lg:py-32 max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="text-4xl lg:text-6xl font-bold text-foreground mb-6 text-balance">
              Intelligent Document Management for Modern Businesses
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-8 text-pretty">
              Unlock the power of semantic search with OCR technology. Find any document instantly, even handwritten
              notes in Nepali or English.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/dashboard">
                <Button size="lg" className="w-full sm:w-auto">
                  Start Searching
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/upload">
                <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                  Upload Documents
                </Button>
              </Link>
            </div>
          </div>

          <Card className="relative shadow-2xl overflow-hidden">
            <div className="aspect-video bg-accent/10 flex items-center justify-center">
              <div className="text-center space-y-4 p-8">
                <Search className="h-16 w-16 text-primary mx-auto" />
                <p className="text-muted-foreground max-w-md">
                  Powerful semantic search that understands context and meaning, not just keywords
                </p>
              </div>
            </div>
          </Card>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-accent/30 py-20 lg:py-32">
          <div className="container px-4 lg:px-8 max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">Everything You Need</h2>
              <p className="text-lg text-muted-foreground">
                Enterprise-grade features designed for efficiency and ease of use
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Search className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Semantic Search</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Advanced AI-powered search that understands context and meaning, delivering accurate results
                    instantly.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>OCR Technology</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Extract text from scanned documents, images, and PDFs with high accuracy in multiple languages.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Zap className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Lightning Fast</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Average search response time under 1 second. Find what you need without waiting.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Globe className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Multilingual Support</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Full support for Nepali and English documents with accurate recognition and search capabilities.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Secure & Compliant</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Enterprise-grade security with encrypted storage and role-based access control.
                  </CardDescription>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 mb-4">
                    <Upload className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Easy Upload</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>
                    Drag-and-drop interface with batch upload support. Process multiple documents at once.
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-20 lg:py-32">
          <div className="container px-4 lg:px-8 max-w-7xl mx-auto">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold text-foreground mb-4">How It Works</h2>
              <p className="text-lg text-muted-foreground">Get started in three simple steps</p>
            </div>

            <div className="grid gap-12 lg:grid-cols-3">
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-6">
                  1
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Upload Documents</h3>
                <p className="text-muted-foreground">
                  Drag and drop your files or select them from your device. Supports PDF, images, and scanned documents.
                </p>
              </div>

              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-6">
                  2
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">AI Processing</h3>
                <p className="text-muted-foreground">
                  Our OCR technology extracts text and metadata automatically. Documents are indexed for semantic
                  search.
                </p>
              </div>

              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground text-2xl font-bold mb-6">
                  3
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">Search & Retrieve</h3>
                <p className="text-muted-foreground">
                  Find documents instantly using natural language queries. Get results ranked by relevance with
                  confidence scores.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-primary py-20 lg:py-32">
          <div className="container px-4 lg:px-8 max-w-4xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold text-primary-foreground mb-6">
              Ready to Transform Your Document Management?
            </h2>
            <p className="text-lg text-primary-foreground/90 mb-8">
              Join organizations already using DocuSearch to save time and improve productivity.
            </p>
            <Link href="/dashboard">
              <Button size="lg" variant="secondary" className="text-lg">
                Get Started Now
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-12">
        <div className="container px-4 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <FileText className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-semibold text-foreground">DocuSearch</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 DocuSearch. Professional Document Intelligence & Search System.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
