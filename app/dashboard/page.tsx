import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  Wallet,
  ArrowRight,
  BarChart3,
  Receipt,
  TrendingUp,
  Calendar,
  Sparkles,
  Plus
} from 'lucide-react'
import { getUser } from '@/app/actions/auth'
import { getExpenseStats } from '@/app/actions/expenses'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ChatAssistant } from '@/components/chat-assistant'
import { AppHeader } from '@/components/app-header'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export default async function DashboardPage() {
  const user = await getUser()

  if (!user) {
    redirect('/signin')
  }

  const statsResult = await getExpenseStats()
  const stats = statsResult.data

  return (
    <div className="min-h-screen bg-background">
      <AppHeader
        title="Expense Tracker"
        userEmail={user.email || ''}
        showAvatar
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {/* Welcome Section */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Welcome back!</h2>
            <p className="text-muted-foreground">
              Here's your financial overview and quick actions
            </p>
          </div>

          {/* Stats Overview */}
          {stats && stats.count > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {/* Total Expenses */}
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                  <div className="rounded-full bg-primary/10 p-2">
                    <Wallet className="h-4 w-4 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ৳{stats.total.toLocaleString('en-BD')}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    All time total
                  </p>
                </CardContent>
              </Card>

              {/* This Month */}
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">This Month</CardTitle>
                  <div className="rounded-full bg-blue-500/10 p-2">
                    <Calendar className="h-4 w-4 text-blue-500" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ৳{stats.monthTotal.toLocaleString('en-BD')}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.monthCount} transactions
                  </p>
                </CardContent>
              </Card>

              {/* Total Transactions */}
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                  <div className="rounded-full bg-amber-500/10 p-2">
                    <Receipt className="h-4 w-4 text-amber-500" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.count}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Total entries
                  </p>
                </CardContent>
              </Card>

              {/* Average */}
              <Card className="shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average</CardTitle>
                  <div className="rounded-full bg-green-500/10 p-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ৳{stats.count > 0 ? Math.round(stats.total / stats.count).toLocaleString('en-BD') : 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Per transaction
                  </p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="border-dashed shadow-sm">
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="rounded-full bg-primary/10 p-4 mb-4">
                  <Wallet className="h-10 w-10 text-primary" />
                </div>
                <h3 className="mb-2 text-xl font-semibold">No expenses yet</h3>
                <p className="mb-6 text-sm text-muted-foreground text-center max-w-sm">
                  Start tracking your spending by adding your first expense. It's quick and easy!
                </p>
                <Button asChild size="lg">
                  <Link href="/expenses">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Expense
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Quick Actions</h3>
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="h-3 w-3" />
                Popular
              </Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {/* Manage Expenses */}
              <Card className="group hover:shadow-md transition-shadow cursor-pointer shadow-sm">
                <Link href="/expenses">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="rounded-lg bg-primary/10 p-3">
                        <Receipt className="h-6 w-6 text-primary" />
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardTitle className="mb-2">Manage Expenses</CardTitle>
                    <CardDescription>
                      Add, edit, and view all your expenses in one place
                    </CardDescription>
                  </CardContent>
                </Link>
              </Card>

              {/* View Analytics */}
              <Card className="group hover:shadow-md transition-shadow cursor-pointer shadow-sm">
                <Link href="/analytics">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="rounded-lg bg-blue-500/10 p-3">
                        <BarChart3 className="h-6 w-6 text-blue-500" />
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <CardTitle className="mb-2">View Analytics</CardTitle>
                    <CardDescription>
                      Insights, charts, and trends about your spending
                    </CardDescription>
                  </CardContent>
                </Link>
              </Card>

              {/* AI Assistant */}
              <Card className="group hover:shadow-md transition-shadow cursor-pointer shadow-sm md:col-span-2 lg:col-span-1">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="rounded-lg bg-purple-500/10 p-3">
                      <Sparkles className="h-6 w-6 text-purple-500" />
                    </div>
                    <Badge variant="default">AI</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardTitle className="mb-2">AI Assistant</CardTitle>
                  <CardDescription>
                    Get personalized financial advice and insights
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* AI Chat Section */}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              <Card className="shadow-sm">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <CardTitle>AI-Powered Tips</CardTitle>
                  </div>
                  <CardDescription>
                    Smart recommendations based on your spending
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg border bg-muted/50 p-4">
                    <p className="text-sm font-medium mb-1">💡 Quick Tip</p>
                    <p className="text-sm text-muted-foreground">
                      Use the chat assistant to automatically categorize expenses, get budget suggestions,
                      and understand your spending patterns better.
                    </p>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">What you can do:</p>
                      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                        <li>• Analyze receipts and extract expense data</li>
                        <li>• Get spending insights and recommendations</li>
                        <li>• Create budgets based on your patterns</li>
                      </ul>
                    </div>
                  </div>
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
