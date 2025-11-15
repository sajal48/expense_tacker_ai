"use client"

import { useChat } from "@ai-sdk/react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, AlertCircle, Upload, X } from "lucide-react"
import { useRef, useEffect, useState } from "react"
import { CoreMessage } from "ai"
import { ExpenseConfirmationForm } from "@/components/expense-confirmation-form"

// Client-side guardrails
const CLIENT_GUARDRAILS = {
  MAX_INPUT_LENGTH: 2000,
  MIN_INPUT_LENGTH: 1,
  RATE_LIMIT_MS: 500, // Minimum ms between messages
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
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
  const [messages, setMessages] = useState<(CoreMessage & { expenseData?: any; extractedData?: any })[]>([])
  const [input, setInput] = useState("")
  const [showConfirmationForm, setShowConfirmationForm] = useState(false)
  const [pendingExpenseData, setPendingExpenseData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastMessageTime, setLastMessageTime] = useState<number>(0)
  const [selectedImage, setSelectedImage] = useState<{ file: File; preview: string } | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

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

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!CLIENT_GUARDRAILS.ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setError('Please upload a JPEG, PNG, or WebP image.')
      return
    }

    // Validate file size
    if (file.size > CLIENT_GUARDRAILS.MAX_IMAGE_SIZE) {
      setError('Image must be less than 5MB.')
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (event) => {
      setSelectedImage({
        file,
        preview: event.target?.result as string,
      })
      setError(null)
    }
    reader.readAsDataURL(file)
  }

  const removeImage = () => {
    setSelectedImage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleAddExpense = async (expenseData: any, messageIndex: number) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch('/api/add-expense', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(expenseData),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to add expense')
      }

      const result = await response.json()
      
      // Add a confirmation message
      const confirmationMessage: CoreMessage & { expenseData?: any } = {
        role: 'assistant',
        content: `✅ Expense added successfully! I've recorded your ${expenseData.category} expense of $${expenseData.amount} for "${expenseData.description}" on ${expenseData.date}.`,
      }

      setMessages((prev) => {
        const updated = [...prev]
        // Remove the expense data from the original message
        updated[messageIndex] = { ...updated[messageIndex], expenseData: undefined }
        return [...updated, confirmationMessage]
      })
    } catch (error) {
      console.error('Error adding expense:', error)
      setError(error instanceof Error ? error.message : 'Failed to add expense')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeclineExpense = (messageIndex: number) => {
    // Remove the expense data from the message
    setMessages((prev) => {
      const updated = [...prev]
      updated[messageIndex] = { ...updated[messageIndex], expenseData: undefined }
      return updated
    })
  }

  const handleFormConfirm = async (formData: any) => {
    setShowConfirmationForm(false)
    setIsLoading(true)
    setError(null)

    try {
      // Handle both single expense and multiple expenses
      const expenses = Array.isArray(formData) ? formData : [formData]
      let successCount = 0

      for (const expense of expenses) {
        const response = await fetch('/api/add-expense', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(expense),
        })

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}))
          throw new Error(errorData.error || 'Failed to add expense')
        }

        successCount++
      }

      // Add a confirmation message
      const isMultiple = expenses.length > 1
      const confirmationMessage: CoreMessage = {
        role: 'assistant',
        content: isMultiple
          ? `✅ Success! I've recorded all ${successCount} expenses from your receipt.`
          : `✅ Expense added successfully! I've recorded your ${expenses[0].category} expense of $${expenses[0].amount} for "${expenses[0].description}" on ${expenses[0].date}.`,
      }

      setMessages((prev) => [...prev, confirmationMessage])
      setPendingExpenseData(null)
    } catch (error) {
      console.error('Error adding expense:', error)
      setError(error instanceof Error ? error.message : 'Failed to add expense')
      // Reopen form if there was an error
      setShowConfirmationForm(true)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFormCancel = () => {
    setShowConfirmationForm(false)
    setPendingExpenseData(null)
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

    // Validate input (if no image, require text input)
    if (!selectedImage) {
      const validation = validateInput(input)
      if (!validation.valid) {
        setError(validation.error || "Invalid message")
        return
      }
    }

    const userMessage: CoreMessage = {
      role: "user",
      content: input.trim() || (selectedImage ? "I've uploaded a receipt image. Can you extract the expense details?" : ""),
    }

    setMessages((prev) => [...prev, userMessage])
    
    // If there's an image, show it in the chat
    if (selectedImage) {
      setMessages((prev) => [...prev, {
        role: "user",
        content: `[IMAGE: ${selectedImage.file.name}]`,
      }])
    }

    setInput("")
    setIsLoading(true)
    setLastMessageTime(now)

    try {
      // Prepare the request body
      const requestBody: any = {
        messages: [...messages, userMessage],
      }

      // If image is selected, add it to request
      if (selectedImage) {
        const reader = new FileReader()
        reader.onload = async () => {
          const base64 = reader.result as string
          requestBody.image = base64
          requestBody.imageName = selectedImage.file.name

          await sendChatRequest(requestBody)
        }
        reader.readAsDataURL(selectedImage.file)
        removeImage()
      } else {
        await sendChatRequest(requestBody)
      }
    } catch (error) {
      console.error("Chat error:", error)
      const errorMessage = error instanceof Error ? error.message : "Failed to send message. Please try again."
      setError(errorMessage)
      
      // Remove the last user messages if there was an error
      setMessages((prev) => {
        let removeCount = 1
        if (selectedImage) removeCount = 2 // Remove both user message and image message
        return prev.slice(0, -removeCount)
      })
      setIsLoading(false)
    }
  }

  const sendChatRequest = async (requestBody: any) => {
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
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

      // Helper function to extract JSON from text with proper bracket matching (handles objects and arrays)
      const extractJSON = (text: string, prefix: string) => {
        const startPattern = new RegExp(`\\[${prefix}:\\s*`)
        const match = text.match(startPattern)
        if (!match) return null
        
        const startIdx = match.index! + match[0].length
        let bracketCount = 0
        let braceCount = 0
        let inString = false
        let escaped = false
        let jsonEnd = -1
        let isArray = text[startIdx] === '['
        
        for (let i = startIdx; i < text.length; i++) {
          const char = text[i]
          
          if (escaped) {
            escaped = false
            continue
          }
          
          if (char === '\\') {
            escaped = true
            continue
          }
          
          if (char === '"') {
            inString = !inString
            continue
          }
          
          if (!inString) {
            if (char === '[') bracketCount++
            if (char === ']') {
              bracketCount--
              if (bracketCount === 0 && isArray) {
                jsonEnd = i + 1
                break
              }
            }
            if (char === '{') braceCount++
            if (char === '}') {
              braceCount--
              if (braceCount === 0 && !isArray) {
                jsonEnd = i + 1
                break
              }
            }
          }
        }
        
        if (jsonEnd === -1) return null
        
        const jsonStr = text.substring(startIdx, jsonEnd)
        try {
          return JSON.parse(jsonStr)
        } catch (e) {
          console.error(`Failed to parse ${prefix}:`, e)
          return null
        }
      }

      // Check if the AI response contains receipt extraction
      const extractedData = extractJSON(text, 'EXTRACT_RECEIPT')
      // Check if the AI response contains an expense creation request
      const expenseData = extractJSON(text, 'ADD_EXPENSE')
      
      let processedText = text

      if (extractedData) {
        try {
          // Remove the [EXTRACT_RECEIPT: ...] part from the displayed message
          const extractMatch = text.match(/\[EXTRACT_RECEIPT:\s*[\[\{][^\]]*[\]\}]\s*\]/)
          if (extractMatch) {
            processedText = text.replace(extractMatch[0], '').trim()
          }
          // Handle both single expense and array of expenses
          if (Array.isArray(extractedData)) {
            // Multiple expenses from receipt
            setPendingExpenseData(extractedData)
          } else {
            // Single expense
            setPendingExpenseData(extractedData)
          }
          setShowConfirmationForm(true)
        } catch (e) {
          // If parsing fails, just show the original text
          console.error('Failed to process extracted data:', e)
        }
      } else if (expenseData) {
        try {
          // Remove the [ADD_EXPENSE: ...] part from the displayed message
          const expenseMatch = text.match(/\[ADD_EXPENSE:\s*\{[^]*?\}\s*\]/)
          if (expenseMatch) {
            processedText = text.replace(expenseMatch[0], '').trim()
          }
        } catch (e) {
          // If parsing fails, just show the original text
          console.error('Failed to process expense data:', e)
        }
      }

      const assistantMessage: CoreMessage & { expenseData?: any; extractedData?: any } = {
        role: "assistant",
        content: processedText,
      }

      if (expenseData) {
        assistantMessage.expenseData = expenseData
      }

      if (extractedData) {
        assistantMessage.extractedData = extractedData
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
                    {message.expenseData && (
                      <div className="mt-3 pt-3 border-t border-muted-foreground/20">
                        <p className="text-xs font-semibold mb-2">Add this expense?</p>
                        <div className="text-xs space-y-1 mb-3 bg-muted/50 p-2 rounded">
                          <p>Amount: ${message.expenseData.amount}</p>
                          <p>Category: {message.expenseData.category}</p>
                          <p>Description: {message.expenseData.description}</p>
                          <p>Date: {message.expenseData.date}</p>
                          <p>Payment: {message.expenseData.paymentMethod}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => handleAddExpense(message.expenseData, index)}
                            disabled={isLoading}
                          >
                            Confirm
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeclineExpense(index)}
                            disabled={isLoading}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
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
        {selectedImage && (
          <div className="w-full flex gap-2 items-end">
            <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-muted">
              <img
                src={selectedImage.preview}
                alt="Receipt preview"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <p className="text-xs font-medium text-foreground">{selectedImage.file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(selectedImage.file.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={removeImage}
              disabled={isLoading}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
        <form onSubmit={handleSubmit} className="flex w-full gap-2">
          <Input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelect}
            disabled={isLoading}
            className="hidden"
          />
          <Button
            type="button"
            size="icon"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            title="Upload receipt image"
          >
            <Upload className="h-4 w-4" />
          </Button>
          <Input
            placeholder="Ask about your expenses, budget, or upload a receipt..."
            value={input}
            onChange={(e) => {
              setInput(e.target.value)
              setError(null)
            }}
            disabled={isLoading || showConfirmationForm}
            maxLength={CLIENT_GUARDRAILS.MAX_INPUT_LENGTH}
            className="flex-1"
          />
          <Button type="submit" size="icon" disabled={(!input.trim() && !selectedImage) || isLoading}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
        <p className="text-xs text-muted-foreground">
          {input.length > 0 && `${input.length}/${CLIENT_GUARDRAILS.MAX_INPUT_LENGTH}`}
        </p>
      </CardFooter>

      {/* Expense Confirmation Form Dialog */}
      {pendingExpenseData && (
        <ExpenseConfirmationForm
          isOpen={showConfirmationForm}
          data={pendingExpenseData}
          onConfirm={handleFormConfirm}
          onCancel={handleFormCancel}
          missingFields={pendingExpenseData.missingFields || []}
        />
      )}
    </Card>
  )
}
