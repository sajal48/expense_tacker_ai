'use client'

import { useState, useMemo } from 'react'
import type { Expense } from '@/types/database'
import { ExpenseFilters } from './expense-filters'
import { ExpensesList } from './expenses-list'
import { Separator } from '@/components/ui/separator'

interface ExpensesViewProps {
  expenses: Expense[]
}

export function ExpensesView({ expenses }: ExpensesViewProps) {
  const [filter, setFilter] = useState<{
    view: 'all' | 'monthly' | 'yearly'
    month?: string
    year?: string
  }>({ view: 'all' })

  const filteredExpenses = useMemo(() => {
    if (filter.view === 'all') {
      return expenses
    }

    if (filter.view === 'monthly' && filter.month && filter.year) {
      return expenses.filter((expense) => {
        const expenseDate = new Date(expense.date)
        const expenseMonth = expenseDate.getMonth()
        const expenseYear = expenseDate.getFullYear()

        return (
          expenseMonth === parseInt(filter.month!) &&
          expenseYear === parseInt(filter.year!)
        )
      })
    }

    if (filter.view === 'yearly' && filter.year) {
      return expenses.filter((expense) => {
        const expenseDate = new Date(expense.date)
        const expenseYear = expenseDate.getFullYear()

        return expenseYear === parseInt(filter.year!)
      })
    }

    return expenses
  }, [expenses, filter])

  // Group expenses by month for grouped view
  const groupedExpenses = useMemo(() => {
    if (filter.view === 'all' || filter.view === 'yearly') {
      return filteredExpenses.reduce((acc, expense) => {
        const date = new Date(expense.date)
        const monthYear = `${date.toLocaleString('default', {
          month: 'long',
        })} ${date.getFullYear()}`

        if (!acc[monthYear]) {
          acc[monthYear] = []
        }
        acc[monthYear].push(expense)
        return acc
      }, {} as Record<string, Expense[]>)
    }
    return null
  }, [filteredExpenses, filter.view])

  return (
    <div className="space-y-6">
      <ExpenseFilters onFilterChange={setFilter} />

      {filter.view === 'monthly' && <ExpensesList expenses={filteredExpenses} />}

      {(filter.view === 'all' || filter.view === 'yearly') && groupedExpenses && (
        <div className="space-y-8">
          {Object.entries(groupedExpenses)
            .sort(([a], [b]) => {
              // Sort by date descending
              const dateA = new Date(groupedExpenses[a][0].date)
              const dateB = new Date(groupedExpenses[b][0].date)
              return dateB.getTime() - dateA.getTime()
            })
            .map(([monthYear, monthExpenses]) => {
              const total = monthExpenses.reduce(
                (sum, exp) => sum + Number(exp.amount),
                0
              )

              return (
                <div key={monthYear} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">{monthYear}</h3>
                    <div className="text-sm text-muted-foreground">
                      {monthExpenses.length}{' '}
                      {monthExpenses.length === 1 ? 'expense' : 'expenses'} •{' '}
                      <span className="font-semibold">
                        ₹{total.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <ExpensesList expenses={monthExpenses} hideHeader />
                </div>
              )
            })}
        </div>
      )}

      {filteredExpenses.length === 0 && (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <p className="text-muted-foreground">
            No expenses found for this period
          </p>
        </div>
      )}
    </div>
  )
}
