import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BarChart3 } from 'lucide-react'
import { getUser } from '@/app/actions/auth'
import { getExpenses, getExpenseStats } from '@/app/actions/expenses'
import { Button } from '@/components/ui/button'
import { AddExpenseDialog } from '@/components/add-expense-dialog'
import { ExpenseStats } from '@/components/expense-stats'
import { ExpensesView } from '@/components/expenses-view'
import { AppHeader } from '@/components/app-header'

export default async function ExpensesPage() {
  const user = await getUser()

  if (!user) {
    redirect('/signin')
  }

  const [expensesResult, statsResult] = await Promise.all([
    getExpenses(),
    getExpenseStats(),
  ])

  const expenses = expensesResult.data || []
  const stats = statsResult.data || {
    total: 0,
    count: 0,
    monthTotal: 0,
    monthCount: 0,
    byCategory: {},
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <AppHeader
        title="Expenses"
        description="Track and manage your expenses"
        showBackButton
        backHref="/dashboard"
        userEmail={user.email || ''}
        showAvatar
        actions={
          <>
            <Button variant="outline" asChild className="hidden sm:flex">
              <Link href="/analytics">
                <BarChart3 className="mr-2 h-4 w-4" />
                Analytics
              </Link>
            </Button>
            <AddExpenseDialog />
          </>
        }
      />

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Stats Cards */}
          <ExpenseStats stats={stats} />

          {/* Expenses View with Filters */}
          <ExpensesView expenses={expenses} />
        </div>
      </main>
    </div>
  )
}
