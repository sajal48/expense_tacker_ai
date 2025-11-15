import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BarChart3 } from 'lucide-react'
import { getUser, signOut } from '@/app/actions/auth'
import { getExpenses, getExpenseStats } from '@/app/actions/expenses'
import { Button } from '@/components/ui/button'
import { AddExpenseDialog } from '@/components/add-expense-dialog'
import { ExpenseStats } from '@/components/expense-stats'
import { ExpensesView } from '@/components/expenses-view'

async function handleSignOut() {
  'use server'
  await signOut()
}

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
      <header className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/dashboard">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Expenses</h1>
                <p className="text-sm text-muted-foreground">
                  Track and manage your expenses
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="outline" asChild className="hidden sm:flex">
                <Link href="/analytics">
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Analytics
                </Link>
              </Button>
              <AddExpenseDialog />
              <span className="text-sm text-muted-foreground hidden sm:inline">
                {user.email}
              </span>
              <form action={handleSignOut}>
                <Button type="submit" variant="outline">
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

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
