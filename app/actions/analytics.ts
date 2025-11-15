'use server'

import { createClient } from '@/lib/supabase/server'

export async function getAnalyticsData() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { data: expenses, error } = await supabase
    .from('expenses')
    .select('amount, category, payment_method, date')
    .eq('user_id', user.id)
    .order('date', { ascending: true })

  if (error || !expenses) {
    return { error: error?.message || 'Failed to fetch expenses' }
  }

  // Type the expenses data
  const typedExpenses = expenses as Array<{ amount: number | string; category: string; payment_method: string; date: string }>

  // Category breakdown
  const categoryData = typedExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount)
    return acc
  }, {} as Record<string, number>)

  // Payment method breakdown
  const paymentMethodData = typedExpenses.reduce((acc, exp) => {
    acc[exp.payment_method] = (acc[exp.payment_method] || 0) + Number(exp.amount)
    return acc
  }, {} as Record<string, number>)

  // Monthly trends (last 6 months)
  const monthlyData: Record<string, { month: string; amount: number; count: number }> = {}
  const now = new Date()
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1)

  typedExpenses.forEach((exp) => {
    const expDate = new Date(exp.date)
    if (expDate >= sixMonthsAgo) {
      const monthKey = `${expDate.getFullYear()}-${String(expDate.getMonth() + 1).padStart(2, '0')}`
      const monthLabel = expDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthLabel, amount: 0, count: 0 }
      }

      monthlyData[monthKey].amount += Number(exp.amount)
      monthlyData[monthKey].count += 1
    }
  })

  // Daily spending (last 30 days)
  const dailyData: Record<string, { date: string; amount: number }> = {}
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

  typedExpenses.forEach((exp) => {
    const expDate = new Date(exp.date)
    if (expDate >= thirtyDaysAgo) {
      const dateKey = exp.date
      const dateLabel = expDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

      if (!dailyData[dateKey]) {
        dailyData[dateKey] = { date: dateLabel, amount: 0 }
      }

      dailyData[dateKey].amount += Number(exp.amount)
    }
  })

  // Top categories (by amount)
  const topCategories = Object.entries(categoryData)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([category, amount]) => ({ category, amount }))

  // Weekly comparison (this week vs last week)
  const thisWeekStart = new Date(now)
  thisWeekStart.setDate(now.getDate() - now.getDay())
  thisWeekStart.setHours(0, 0, 0, 0)

  const lastWeekStart = new Date(thisWeekStart)
  lastWeekStart.setDate(lastWeekStart.getDate() - 7)

  const thisWeekExpenses = typedExpenses.filter((exp) => new Date(exp.date) >= thisWeekStart)
  const lastWeekExpenses = typedExpenses.filter((exp) => {
    const date = new Date(exp.date)
    return date >= lastWeekStart && date < thisWeekStart
  })

  const thisWeekTotal = thisWeekExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
  const lastWeekTotal = lastWeekExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)

  return {
    data: {
      categoryData: Object.entries(categoryData).map(([name, value]) => ({ name, value })),
      paymentMethodData: Object.entries(paymentMethodData).map(([name, value]) => ({ name, value })),
      monthlyTrends: Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month)),
      dailyTrends: Object.values(dailyData).sort((a, b) => a.date.localeCompare(b.date)),
      topCategories,
      weeklyComparison: {
        thisWeek: thisWeekTotal,
        lastWeek: lastWeekTotal,
        change: lastWeekTotal > 0 ? ((thisWeekTotal - lastWeekTotal) / lastWeekTotal) * 100 : 0,
      },
    },
  }
}
