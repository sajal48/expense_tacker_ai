"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, ChevronLeft, ChevronRight } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface SingleExpense {
  amount?: string | number
  category?: string
  description?: string
  date?: string
  paymentMethod?: string
  notes?: string
}

interface ExpenseConfirmationFormProps {
  isOpen: boolean
  data: SingleExpense | SingleExpense[]
  onConfirm: (data: any) => void
  onCancel: () => void
  missingFields?: string[]
}

const CATEGORIES = ['food', 'transport', 'entertainment', 'utilities', 'healthcare', 'shopping', 'education', 'travel', 'other']
const PAYMENT_METHODS = ['cash', 'credit_card', 'debit_card', 'bkash', 'bank_transfer', 'other']

export function ExpenseConfirmationForm({
  isOpen,
  data,
  onConfirm,
  onCancel,
  missingFields = [],
}: ExpenseConfirmationFormProps) {
  // Handle both single and multiple expenses
  const expenses = Array.isArray(data) ? data : [data]
  const isMultiple = expenses.length > 1
  const [currentIndex, setCurrentIndex] = useState(0)

  const [formDataList, setFormDataList] = useState<any[]>(
    expenses.map((expense) => ({
      amount: expense.amount?.toString() || '',
      category: expense.category?.toLowerCase() || '',
      description: expense.description || '',
      date: expense.date || new Date().toISOString().split('T')[0],
      paymentMethod: expense.paymentMethod?.toLowerCase().replace(/\s+/g, '_') || '',
      notes: expense.notes || '',
    }))
  )

  const currentFormData = formDataList[currentIndex]
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    // When multiple expenses, validate all before allowing confirm
    const itemsToValidate = isMultiple ? formDataList : [currentFormData]
    let hasErrors = false

    for (const item of itemsToValidate) {
      if (!item.amount || isNaN(Number(item.amount))) {
        newErrors.amount = 'Valid amount required for all items'
        hasErrors = true
        break
      } else if (Number(item.amount) <= 0) {
        newErrors.amount = 'Amount must be greater than 0 for all items'
        hasErrors = true
        break
      }

      if (!item.category) {
        newErrors.category = 'Category is required for all items'
        hasErrors = true
        break
      }

      if (!item.description?.trim()) {
        newErrors.description = 'Description is required for all items'
        hasErrors = true
        break
      }

      if (!item.date) {
        newErrors.date = 'Date is required for all items'
        hasErrors = true
        break
      }

      if (!item.paymentMethod) {
        newErrors.paymentMethod = 'Payment method is required for all items'
        hasErrors = true
        break
      }
    }

    setErrors(newErrors)
    return !hasErrors
  }

  const updateCurrentForm = (updates: Partial<typeof currentFormData>) => {
    setFormDataList((prev) => {
      const updated = [...prev]
      updated[currentIndex] = { ...updated[currentIndex], ...updates }
      return updated
    })
  }

  const handleConfirm = () => {
    if (validateForm()) {
      const confirmData = isMultiple ? formDataList : formDataList[0]
      onConfirm(confirmData)
    }
  }

  const handleNext = () => {
    if (currentIndex < expenses.length - 1) {
      setCurrentIndex(currentIndex + 1)
      setErrors({})
    }
  }

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
      setErrors({})
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-sm max-h-[90vh] flex flex-col">
        <DialogHeader className="shrink-0">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle>Review Expense Details</DialogTitle>
              {isMultiple && (
                <p className="text-xs text-muted-foreground mt-1">
                  Item {currentIndex + 1} of {expenses.length}
                </p>
              )}
            </div>
          </div>
          <DialogDescription>
            The form below shows the details extracted from your receipt. Please fill in or correct any missing information, then click "Confirm & Add Expense".
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 min-h-0">
          {missingFields.length > 0 && (
            <div className="flex gap-2 rounded-lg bg-amber-50 p-3 text-amber-900 border border-amber-200">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <p className="text-sm font-medium">
                Please fill in: <span className="font-normal">{missingFields.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')}</span>
              </p>
            </div>
          )}

          {/* Amount */}
          <div className="space-y-2">
            <Label htmlFor="amount" className="font-medium">
              Amount <span className="text-red-500">*</span>
            </Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              autoFocus={!currentFormData.amount || missingFields.includes('amount')}
              value={currentFormData.amount}
              onChange={(e) => {
                updateCurrentForm({ amount: e.target.value })
                setErrors((prev) => {
                  const newErrors = { ...prev }
                  delete newErrors.amount
                  return newErrors
                })
              }}
              className={errors.amount ? 'border-red-500' : ''}
            />
            {errors.amount && <p className="text-xs text-red-500">{errors.amount}</p>}
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="font-medium">
              Category <span className="text-red-500">*</span>
            </Label>
            <Select value={currentFormData.category} onValueChange={(value) => {
              updateCurrentForm({ category: value })
              setErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors.category
                return newErrors
              })
            }}>
              <SelectTrigger id="category" className={errors.category ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="text-xs text-red-500">{errors.category}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="font-medium">
              Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              placeholder="What was purchased?"
              value={currentFormData.description}
              onChange={(e) => {
                updateCurrentForm({ description: e.target.value })
                setErrors((prev) => {
                  const newErrors = { ...prev }
                  delete newErrors.description
                  return newErrors
                })
              }}
              className={`resize-none ${errors.description ? 'border-red-500' : ''}`}
              rows={2}
            />
            {errors.description && <p className="text-xs text-red-500">{errors.description}</p>}
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date" className="font-medium">
              Date <span className="text-red-500">*</span>
            </Label>
            <Input
              id="date"
              type="date"
              value={currentFormData.date}
              onChange={(e) => {
                updateCurrentForm({ date: e.target.value })
                setErrors((prev) => {
                  const newErrors = { ...prev }
                  delete newErrors.date
                  return newErrors
                })
              }}
              className={errors.date ? 'border-red-500' : ''}
            />
            {errors.date && <p className="text-xs text-red-500">{errors.date}</p>}
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label htmlFor="paymentMethod" className="font-medium">
              Payment Method <span className="text-red-500">*</span>
            </Label>
            <Select value={currentFormData.paymentMethod} onValueChange={(value) => {
              updateCurrentForm({ paymentMethod: value })
              setErrors((prev) => {
                const newErrors = { ...prev }
                delete newErrors.paymentMethod
                return newErrors
              })
            }}>
              <SelectTrigger 
                id="paymentMethod" 
                className={errors.paymentMethod ? 'border-red-500' : ''}
                autoFocus={missingFields.includes('paymentMethod')}
              >
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                {PAYMENT_METHODS.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method
                      .split('_')
                      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                      .join(' ')}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.paymentMethod && <p className="text-xs text-red-500">{errors.paymentMethod}</p>}
          </div>

          {/* Notes (Optional) */}
          <div className="space-y-2">
            <Label htmlFor="notes" className="font-medium">
              Notes <span className="text-muted-foreground text-sm">(optional)</span>
            </Label>
            <Textarea
              id="notes"
              placeholder="Add any additional notes..."
              value={currentFormData.notes}
              onChange={(e) => updateCurrentForm({ notes: e.target.value })}
              className="resize-none"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter className="shrink-0 flex flex-wrap gap-2 justify-between border-t pt-4 mt-4">
          <div className="flex gap-2 flex-wrap">
            {isMultiple && (
              <>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  size="sm"
                >
                  ← Prev
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleNext}
                  disabled={currentIndex === expenses.length - 1}
                  size="sm"
                >
                  Next →
                </Button>
              </>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button type="button" variant="outline" onClick={onCancel} size="sm">
              Cancel
            </Button>
            <Button type="button" variant="default" onClick={handleConfirm} size="sm">
              Confirm & Add {isMultiple ? `All ${expenses.length}` : 'Expense'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
