import { redirect } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  TrendingUp,
  TrendingDown,
  Wallet,
  Receipt,
  CreditCard,
  Calendar,
  PieChart,
  BarChart3
} from 'lucide-react'
import { getUser, signOut } from '@/app/actions/auth'
import { getAnalyticsData } from '@/app/actions/analytics'
import { Button } from '@/components/ui/button'
import {
  CategoryBreakdown,
  MonthlyTrends,
  PaymentMethods,
  TopCategories,
} from '@/components/analytics-charts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'

async function handleSignOut() {
  'use server'
  await signOut()
}

export default async function AnalyticsPage() {
  const user = await getUser()

  if (!user) {
    redirect('/signin')
  }

  const analyticsResult = await getAnalyticsData()

  if (analyticsResult.error || !analyticsResult.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted/30">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <BarChart3 className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardTitle>No Data Available</CardTitle>
            <CardDescription>
              Add some expenses to see your analytics dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Button asChild size="lg">
              <Link href="/expenses">
                <Receipt className="mr-2 h-4 w-4" />
                Add Expenses
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { data } = analyticsResult

  // Check if there's any data
  const hasData = data.categoryData.length > 0

  // Calculate summary statistics
  const totalSpent = data.categoryData.reduce((sum, item) => sum + item.value, 0)
  const totalTransactions = data.monthlyTrends.reduce((sum, item) => sum + item.count, 0)
  const avgTransaction = totalTransactions > 0 ? totalSpent / totalTransactions : 0
  const isSpendingUp = data.weeklyComparison.change > 0

  // Get user initials for avatar
  const userInitials = user.email?.slice(0, 2).toUpperCase() || 'U'

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" asChild>
                <Link href="/dashboard">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Analytics Dashboard</h1>
                <p className="text-sm text-muted-foreground">
                  Comprehensive insights into your spending
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium">{user.email}</p>
                <p className="text-xs text-muted-foreground">Signed in</p>
              </div>
              <Avatar>
                <AvatarFallback>{userInitials}</AvatarFallback>
              </Avatar>
              <form action={handleSignOut}>
                <Button type="submit" variant="outline" size="sm">
                  Sign out
                </Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {hasData ? (
          <div className="space-y-8">
            {/* Summary Stats */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {/* Total Spent */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ৳{totalSpent.toLocaleString('en-BD')}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Across all categories
                  </p>
                </CardContent>
              </Card>

              {/* This Week */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">This Week</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ৳{data.weeklyComparison.thisWeek.toLocaleString('en-BD')}
                  </div>
                  <div className="flex items-center text-xs">
                    {isSpendingUp ? (
                      <>
                        <TrendingUp className="mr-1 h-3 w-3 text-red-500" />
                        <span className="text-red-500">
                          +{Math.abs(data.weeklyComparison.change).toFixed(1)}% from last week
                        </span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="mr-1 h-3 w-3 text-green-500" />
                        <span className="text-green-500">
                          -{Math.abs(data.weeklyComparison.change).toFixed(1)}% from last week
                        </span>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Total Transactions */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                  <Receipt className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalTransactions}</div>
                  <p className="text-xs text-muted-foreground">
                    Total expense entries
                  </p>
                </CardContent>
              </Card>

              {/* Average Transaction */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Transaction</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ৳{avgTransaction.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Per expense
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Tabbed Analytics Views */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="overview" className="flex items-center gap-2">
                  <PieChart className="h-4 w-4" />
                  <span className="hidden sm:inline">Overview</span>
                </TabsTrigger>
                <TabsTrigger value="categories" className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline">Categories</span>
                </TabsTrigger>
                <TabsTrigger value="trends" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="hidden sm:inline">Trends</span>
                </TabsTrigger>
                <TabsTrigger value="payment" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  <span className="hidden sm:inline">Payment</span>
                </TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                {/* Monthly Trends */}
                {data.monthlyTrends.length > 0 && (
                  <MonthlyTrends data={data.monthlyTrends} />
                )}

                {/* Category and Payment Methods */}
                <div className="grid gap-6 lg:grid-cols-2">
                  {data.categoryData.length > 0 && (
                    <CategoryBreakdown data={data.categoryData} />
                  )}
                  {data.paymentMethodData.length > 0 && (
                    <PaymentMethods data={data.paymentMethodData} />
                  )}
                </div>
              </TabsContent>

              {/* Categories Tab */}
              <TabsContent value="categories" className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  {data.categoryData.length > 0 && (
                    <CategoryBreakdown data={data.categoryData} />
                  )}
                  {data.topCategories.length > 0 && (
                    <TopCategories data={data.topCategories} />
                  )}
                </div>

                {/* Category Details with Progress Bars */}
                <Card>
                  <CardHeader>
                    <CardTitle>Category Breakdown</CardTitle>
                    <CardDescription>Detailed spending by category with percentages</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {data.categoryData
                      .sort((a, b) => b.value - a.value)
                      .map((category) => {
                        const percentage = (category.value / totalSpent) * 100
                        return (
                          <div key={category.name} className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="capitalize">
                                  {category.name.replace('_', ' ')}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-medium">
                                  ৳{category.value.toLocaleString('en-BD')}
                                </span>
                                <span className="text-muted-foreground w-12 text-right">
                                  {percentage.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        )
                      })}
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Trends Tab */}
              <TabsContent value="trends" className="space-y-6">
                {data.monthlyTrends.length > 0 && (
                  <MonthlyTrends data={data.monthlyTrends} />
                )}

                {/* Weekly Comparison Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>Weekly Comparison</CardTitle>
                    <CardDescription>Current week vs previous week</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground">This Week</p>
                          <p className="text-3xl font-bold">
                            ৳{data.weeklyComparison.thisWeek.toLocaleString('en-BD')}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-muted-foreground">Last Week</p>
                          <p className="text-3xl font-bold">
                            ৳{data.weeklyComparison.lastWeek.toLocaleString('en-BD')}
                          </p>
                        </div>
                      </div>

                      <Separator />

                      <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="flex items-center gap-3">
                          {isSpendingUp ? (
                            <div className="rounded-full bg-red-500/10 p-2">
                              <TrendingUp className="h-5 w-5 text-red-500" />
                            </div>
                          ) : (
                            <div className="rounded-full bg-green-500/10 p-2">
                              <TrendingDown className="h-5 w-5 text-green-500" />
                            </div>
                          )}
                          <div>
                            <p className={`text-lg font-semibold ${isSpendingUp ? 'text-red-500' : 'text-green-500'}`}>
                              {Math.abs(data.weeklyComparison.change).toFixed(1)}% {isSpendingUp ? 'increase' : 'decrease'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {isSpendingUp
                                ? 'Spending is higher than last week'
                                : 'Great! Spending is lower than last week'}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Payment Methods Tab */}
              <TabsContent value="payment" className="space-y-6">
                {data.paymentMethodData.length > 0 && (
                  <PaymentMethods data={data.paymentMethodData} />
                )}

                {/* Payment Method Details */}
                <Card>
                  <CardHeader>
                    <CardTitle>Payment Method Breakdown</CardTitle>
                    <CardDescription>How you're paying for expenses</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {data.paymentMethodData
                      .sort((a, b) => b.value - a.value)
                      .map((method) => {
                        const percentage = (method.value / totalSpent) * 100
                        return (
                          <div key={method.name} className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <div className="flex items-center gap-2">
                                <Badge variant="secondary" className="capitalize">
                                  {method.name.replace('_', ' ')}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-medium">
                                  ৳{method.value.toLocaleString('en-BD')}
                                </span>
                                <span className="text-muted-foreground w-12 text-right">
                                  {percentage.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        )
                      })}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="rounded-full bg-muted p-4 mb-4">
                <BarChart3 className="h-10 w-10 text-muted-foreground" />
              </div>
              <h3 className="mb-2 text-xl font-semibold">No data yet</h3>
              <p className="mb-6 text-sm text-muted-foreground text-center max-w-sm">
                Start adding expenses to see your personalized analytics dashboard with insights and trends
              </p>
              <Button asChild size="lg">
                <Link href="/expenses">
                  <Receipt className="mr-2 h-4 w-4" />
                  Add Your First Expense
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
