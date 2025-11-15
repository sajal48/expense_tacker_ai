"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle } from "lucide-react"

interface ExpenseConfirmationFormProps {
  isOpen: boolean
  data: {
    amount?: string | number
    category?: string
    description?: string
    date?: string
    paymentMethod?: string
    notes?: string
  }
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
  const [formData, setFormData] = useState({
    amount: data.amount?.toString() || '',
    category: data.category?.toLowerCase() || '',
    description: data.description || '',
    date: data.date || new Date().toISOString().split('T')[0],
    paymentMethod: data.paymentMethod?.toLowerCase().replace(/\s+/g, '_') || '',
    notes: data.notes || '',
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.amount || isNaN(Number(formData.amount))) {
      newErrors.amount = 'Valid amount required'
    } else if (Number(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0'
    }

    if (!formData.category) {
      newErrors.category = 'Category is required'
    }

    if (!formData.description?.trim()) {
      newErrors.description = 'Description is required'
    }

    if (!formData.date) {
      newErrors.date = 'Date is required'
    }

    if (!formData.paymentMethod) {
      newErrors.paymentMethod = 'Payment method is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleConfirm = () => {
    if (validateForm()) {
      onConfirm({
        amount: Number(formData.amount),
        category: formData.category,
        description: formData.description,
        date: formData.date,
        paymentMethod: formData.paymentMethod,
        notes: formData.notes || undefined,
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Review Expense Details</DialogTitle>
          <DialogDescription>
            The form below shows the details extracted from your receipt. Please fill in or correct any missing information, then click "Confirm & Add Expense".
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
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
              autoFocus={!formData.amount || missingFields.includes('amount')}
              value={formData.amount}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, amount: e.target.value }))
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
            <Select value={formData.category} onValueChange={(value) => {
              setFormData((prev) => ({ ...prev, category: value }))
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
              value={formData.description}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, description: e.target.value }))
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
              value={formData.date}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, date: e.target.value }))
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
            <Select value={formData.paymentMethod} onValueChange={(value) => {
              setFormData((prev) => ({ ...prev, paymentMethod: value }))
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
              value={formData.notes}
              onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
              className="resize-none"
              rows={2}
            />
          </div>
        </div>

        <DialogFooter className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="button" variant="default" onClick={handleConfirm}>
            Confirm & Add Expense
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
