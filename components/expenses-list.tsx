'use client'

import { useState } from 'react'
import { MoreHorizontal, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { EditExpenseDialog } from '@/components/edit-expense-dialog'
import type { Expense } from '@/types/database'
import { deleteExpense } from '@/app/actions/expenses'

const categoryColors: Record<string, string> = {
  food: 'bg-chart-1/10 text-chart-1 hover:bg-chart-1/20',
  transport: 'bg-chart-2/10 text-chart-2 hover:bg-chart-2/20',
  entertainment: 'bg-chart-3/10 text-chart-3 hover:bg-chart-3/20',
  utilities: 'bg-chart-4/10 text-chart-4 hover:bg-chart-4/20',
  healthcare: 'bg-chart-5/10 text-chart-5 hover:bg-chart-5/20',
  shopping: 'bg-chart-1/10 text-chart-1 hover:bg-chart-1/20',
  education: 'bg-chart-2/10 text-chart-2 hover:bg-chart-2/20',
  travel: 'bg-chart-3/10 text-chart-3 hover:bg-chart-3/20',
  other: 'bg-chart-4/10 text-chart-4 hover:bg-chart-4/20',
}

const categoryLabels: Record<string, string> = {
  food: 'Food & Dining',
  transport: 'Transportation',
  entertainment: 'Entertainment',
  utilities: 'Utilities',
  healthcare: 'Healthcare',
  shopping: 'Shopping',
  education: 'Education',
  travel: 'Travel',
  other: 'Other',
}

interface ExpensesListProps {
  expenses: Expense[]
  hideHeader?: boolean
}

export function ExpensesList({ expenses, hideHeader = false }: ExpensesListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this expense?')) {
      return
    }

    setDeletingId(id)
    await deleteExpense(id)
    setDeletingId(null)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-BD', {
      style: 'currency',
      currency: 'BDT',
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  if (expenses.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <p className="text-muted-foreground">No expenses yet</p>
          <p className="text-sm text-muted-foreground">
            Click "Add Expense" to get started
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      {!hideHeader && (
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
          <CardDescription>
            {expenses.length} {expenses.length === 1 ? 'expense' : 'expenses'} recorded
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className={hideHeader ? 'pt-6' : ''}>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">
                    {formatDate(expense.date)}
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{expense.description}</div>
                      {expense.notes && (
                        <div className="text-sm text-muted-foreground">
                          {expense.notes}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className={categoryColors[expense.category]}
                    >
                      {categoryLabels[expense.category]}
                    </Badge>
                  </TableCell>
                  <TableCell className="capitalize">
                    {expense.payment_method.replace('_', ' ')}
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    {formatCurrency(Number(expense.amount))}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={deletingId === expense.id}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onSelect={(e) => e.preventDefault()}
                        >
                          <EditExpenseDialog
                            expense={expense}
                            trigger={
                              <button className="flex w-full items-center">
                                Edit
                              </button>
                            }
                          />
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => handleDelete(expense.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}
