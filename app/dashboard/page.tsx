import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Wallet, ArrowRight, BarChart3, Receipt } from 'lucide-react'
import { getUser, signOut } from '@/app/actions/auth'
import { getExpenseStats } from '@/app/actions/expenses'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChatAssistant } from '@/components/chat-assistant'

async function handleSignOut() {
  'use server'
  await signOut()
}

export default async function DashboardPage() {
  const user = await getUser()

  if (!user) {
    redirect('/signin')
  }

  const statsResult = await getExpenseStats()
  const stats = statsResult.data

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Expense Tracker</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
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

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-2">
            <Button asChild variant="outline" size="lg" className="h-auto py-6">
              <Link href="/expenses" className="flex items-center gap-3">
                <Receipt className="h-6 w-6" />
                <div className="text-left">
                  <div className="font-semibold">Manage Expenses</div>
                  <div className="text-xs text-muted-foreground">
                    Add, edit, and view all your expenses
                  </div>
                </div>
                <ArrowRight className="ml-auto h-5 w-5" />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="h-auto py-6">
              <Link href="/analytics" className="flex items-center gap-3">
                <BarChart3 className="h-6 w-6" />
                <div className="text-left">
                  <div className="font-semibold">View Analytics</div>
                  <div className="text-xs text-muted-foreground">
                    Insights and charts about your spending
                  </div>
                </div>
                <ArrowRight className="ml-auto h-5 w-5" />
              </Link>
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Welcome back!</CardTitle>
              <CardDescription>
                Here's a quick overview of your expenses
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats && stats.count > 0 ? (
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="rounded-lg border p-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Wallet className="h-4 w-4" />
                        Total Expenses
                      </div>
                      <div className="mt-2 text-3xl font-bold">
                        ৳{stats.total.toLocaleString('en-BD')}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {stats.count} transactions
                      </p>
                    </div>
                    <div className="rounded-lg border p-4">
                      <div className="text-sm text-muted-foreground">
                        This Month
                      </div>
                      <div className="mt-2 text-3xl font-bold">
                        ৳{stats.monthTotal.toLocaleString('en-BD')}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {stats.monthCount} expenses
                      </p>
                    </div>
                  </div>

                  <Button asChild className="w-full">
                    <Link href="/expenses">
                      View All Expenses
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Wallet className="mb-4 h-12 w-12 text-muted-foreground" />
                  <h3 className="mb-2 text-lg font-semibold">No expenses yet</h3>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Start tracking your spending by adding your first expense
                  </p>
                  <Button asChild>
                    <Link href="/expenses">
                      Get Started
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Chat Assistant */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Quick Tips</CardTitle>
                  <CardDescription>
                    AI-powered insights and recommendations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Use the chat assistant to get personalized financial advice, categorize expenses,
                    and understand your spending patterns better.
                  </p>
                </CardContent>
              </Card>
            </div>
            <div className="lg:col-span-1">
              <ChatAssistant />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
