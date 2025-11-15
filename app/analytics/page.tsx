import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, BarChart3 } from 'lucide-react'
import { getUser, signOut } from '@/app/actions/auth'
import { getAnalyticsData } from '@/app/actions/analytics'
import { Button } from '@/components/ui/button'
import {
  CategoryBreakdown,
  MonthlyTrends,
  PaymentMethods,
  TopCategories,
  WeeklyComparison,
} from '@/components/analytics-charts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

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
      <div className="flex min-h-screen items-center justify-center">
        <Card>
          <CardHeader>
            <CardTitle>No Data Available</CardTitle>
            <CardDescription>
              Add some expenses to see analytics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/expenses">Add Expenses</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { data } = analyticsResult

  // Check if there's any data
  const hasData = data.categoryData.length > 0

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
              <div className="flex items-center gap-2">
                <BarChart3 className="h-6 w-6" />
                <div>
                  <h1 className="text-2xl font-bold">Analytics</h1>
                  <p className="text-sm text-muted-foreground">
                    Insights into your spending patterns
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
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
        {hasData ? (
          <div className="space-y-8">
            {/* Weekly Comparison */}
            <WeeklyComparison data={data.weeklyComparison} />

            {/* Monthly Trends */}
            {data.monthlyTrends.length > 0 && (
              <MonthlyTrends data={data.monthlyTrends} />
            )}

            {/* Category and Payment Methods */}
            <div className="grid gap-8 md:grid-cols-2">
              {data.categoryData.length > 0 && (
                <CategoryBreakdown data={data.categoryData} />
              )}
              {data.paymentMethodData.length > 0 && (
                <PaymentMethods data={data.paymentMethodData} />
              )}
            </div>

            {/* Top Categories */}
            {data.topCategories.length > 0 && (
              <TopCategories data={data.topCategories} />
            )}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BarChart3 className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="mb-2 text-lg font-semibold">No data yet</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                Start adding expenses to see analytics
              </p>
              <Button asChild>
                <Link href="/expenses">Add Expenses</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  )
}
