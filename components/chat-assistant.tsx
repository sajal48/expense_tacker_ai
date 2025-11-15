"use client"

import { useChat } from "@ai-sdk/react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, AlertCircle } from "lucide-react"
import { useRef, useEffect, useState } from "react"
import { CoreMessage } from "ai"

// Client-side guardrails
const CLIENT_GUARDRAILS = {
  MAX_INPUT_LENGTH: 2000,
  MIN_INPUT_LENGTH: 1,
  RATE_LIMIT_MS: 500, // Minimum ms between messages
  BLOCKED_PATTERNS: [
    /password/i,
    /credit\s*card/i,
    /social\s*security/i,
    /ssn/i,
    /bank\s*account/i,
    /api\s*key/i,
    /secret\s*key/i,
    /private\s*key/i,
    /bearer\s*token/i,
  ],
};

export function ChatAssistant() {
  const [isMounted, setIsMounted] = useState(false)
  const [messages, setMessages] = useState<CoreMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastMessageTime, setLastMessageTime] = useState<number>(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Set mounted state on client-side
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  // Client-side input validation
  const validateInput = (text: string): { valid: boolean; error?: string } => {
    const trimmed = text.trim()

    // Check length
    if (trimmed.length < CLIENT_GUARDRAILS.MIN_INPUT_LENGTH) {
      return { valid: false, error: "Please enter a message." }
    }

    if (trimmed.length > CLIENT_GUARDRAILS.MAX_INPUT_LENGTH) {
      return { valid: false, error: `Message too long. Maximum ${CLIENT_GUARDRAILS.MAX_INPUT_LENGTH} characters.` }
    }

    // Check for sensitive info patterns
    for (const pattern of CLIENT_GUARDRAILS.BLOCKED_PATTERNS) {
      if (pattern.test(trimmed)) {
        return { 
          valid: false, 
          error: "Please avoid sharing sensitive information like passwords or account numbers." 
        }
      }
    }

    return { valid: true }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (isLoading) return

    // Rate limiting
    const now = Date.now()
    if (now - lastMessageTime < CLIENT_GUARDRAILS.RATE_LIMIT_MS) {
      setError("Please wait a moment before sending another message.")
      return
    }

    // Validate input
    const validation = validateInput(input)
    if (!validation.valid) {
      setError(validation.error || "Invalid message")
      return
    }

    const userMessage: CoreMessage = {
      role: "user",
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)
    setLastMessageTime(now)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: [...messages, userMessage],
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || "Failed to get response")
      }

      const reader = response.body?.getReader()
      if (!reader) {
        throw new Error("No response body")
      }

      let text = ""
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        text += new TextDecoder().decode(value)
      }

      if (!text.trim()) {
        throw new Error("Empty response received")
      }

      const assistantMessage: CoreMessage = {
        role: "assistant",
        content: text,
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Chat error:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to send message. Please try again."
      setError(errorMessage)
      
      // Remove the last user message if there was an error
      setMessages((prev) => prev.slice(0, -1))
    } finally {
      setIsLoading(false)
    }
  }

  // Ensure we have all handlers and component is mounted before rendering the form
  const isReady = isMounted

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5" />
          Financial Assistant
        </CardTitle>
        <CardDescription>
          Ask me anything about your expenses, budgets, or spending patterns
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-0">
        <ScrollArea className="h-full px-4" ref={scrollRef}>
          <div className="space-y-4 py-4">
            {error && (
              <div className="flex gap-2 rounded-lg bg-destructive/10 p-3 text-destructive">
                <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {messages && messages.length === 0 && (
              <div className="text-center text-muted-foreground py-8">
                <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-sm">
                  Start a conversation! Ask me about your expenses or budget.
                </p>
                <p className="text-xs mt-4 opacity-60">
                  I can help you understand spending patterns, categorize expenses, and manage budgets.
                </p>
              </div>
            )}

            {messages && messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`flex gap-3 max-w-[80%] ${
                    message.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {message.role === "user" ? (
                      <User className="h-4 w-4" />
                    ) : (
                      <Bot className="h-4 w-4" />
                    )}
                  </div>

                  <div
                    className={`rounded-lg px-4 py-2 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">
                      {typeof message.content === "string" ? message.content : ""}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex gap-3 max-w-[80%]">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-lg px-4 py-2 bg-muted">
                    <p className="text-sm text-muted-foreground">Thinking...</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="border-t p-4 flex-col gap-2">
        <form onSubmit={handleSubmit} className="flex w-full gap-2">
          <Input
            placeholder="Ask about your expenses, budget, or spending patterns..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setError(null)
            }}
            disabled={isLoading}
            maxLength={CLIENT_GUARDRAILS.MAX_INPUT_LENGTH}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={!input.trim() || isLoading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          {input.length > 0 && `${input.length}/${CLIENT_GUARDRAILS.MAX_INPUT_LENGTH}`}
        </p>
      </CardFooter>
    </Card>
  )
}
