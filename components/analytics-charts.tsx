'use client'

import {
  Bar,
  BarChart,
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from '@/components/ui/chart'
import { TrendingUp, TrendingDown } from 'lucide-react'

const categoryColors: Record<string, string> = {
  food: '#10b981',
  transport: '#3b82f6',
  entertainment: '#f59e0b',
  utilities: '#ef4444',
  healthcare: '#8b5cf6',
  shopping: '#ec4899',
  education: '#14b8a6',
  travel: '#f97316',
  other: '#6366f1',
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

interface CategoryBreakdownProps {
  data: Array<{ name: string; value: number }>
}

export function CategoryBreakdown({ data }: CategoryBreakdownProps) {
  const formattedData = data.map((item) => ({
    category: categoryLabels[item.name] || item.name,
    amount: item.value,
    fill: categoryColors[item.name] || '#6366f1',
  }))

  const chartColors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

  const chartConfig = formattedData.reduce((acc, item, index) => {
    acc[item.category] = {
      label: item.category,
      color: chartColors[index % chartColors.length],
    }
    return acc
  }, {} as any)

  const totalAmount = formattedData.reduce((sum, item) => sum + item.amount, 0)

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Category Distribution</span>
          <span className="text-lg font-normal text-muted-foreground">
            ৳{totalAmount.toLocaleString('en-BD')}
          </span>
        </CardTitle>
        <CardDescription>How your spending is distributed across categories</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[350px] w-full">
          <PieChart margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => `৳${Number(value).toLocaleString('en-BD')}`}
                />
              }
            />
            <Pie
              data={formattedData}
              dataKey="amount"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={60}
              label={({ category, percent }) => `${(percent * 100).toFixed(0)}%`}
              labelLine={false}
            >
              {formattedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <ChartLegend content={<ChartLegendContent />} />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

interface MonthlyTrendsProps {
  data: Array<{ month: string; amount: number; count: number }>
}

export function MonthlyTrends({ data }: MonthlyTrendsProps) {
  const chartConfig = {
    amount: {
      label: 'Amount Spent',
      color: '#10b981',
    },
  }

  const totalSpent = data.reduce((sum, item) => sum + item.amount, 0)
  const avgMonthly = data.length > 0 ? totalSpent / data.length : 0

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Monthly Spending Trend</CardTitle>
            <CardDescription>Your expenses over the last 6 months</CardDescription>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Avg. Monthly</p>
            <p className="text-lg font-semibold">৳{avgMonthly.toLocaleString('en-BD', { maximumFractionDigits: 0 })}</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[350px] w-full">
          <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              className="text-xs"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `৳${value.toLocaleString('en-BD', { notation: 'compact' })}`}
              className="text-xs"
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => `৳${Number(value).toLocaleString('en-BD')}`}
                />
              }
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', r: 5 }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

interface PaymentMethodsProps {
  data: Array<{ name: string; value: number }>
}

export function PaymentMethods({ data }: PaymentMethodsProps) {
  const chartColors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

  const formattedData = data.map((item, index) => ({
    method: item.name.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
    amount: item.value,
    fill: chartColors[index % chartColors.length],
  }))

  const chartConfig = formattedData.reduce((acc, item, index) => {
    acc[item.method] = {
      label: item.method,
      color: chartColors[index % chartColors.length],
    }
    return acc
  }, {} as any)

  const totalAmount = formattedData.reduce((sum, item) => sum + item.amount, 0)
  const mostUsed = formattedData.length > 0 ? formattedData.reduce((max, item) => item.amount > max.amount ? item : max) : null

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Payment Methods</CardTitle>
            <CardDescription>How you're paying for expenses</CardDescription>
          </div>
          {mostUsed && (
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Most Used</p>
              <p className="text-lg font-semibold">{mostUsed.method}</p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[350px] w-full">
          <BarChart data={formattedData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              dataKey="method"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              className="text-xs"
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `৳${value.toLocaleString('en-BD', { notation: 'compact' })}`}
              className="text-xs"
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => `৳${Number(value).toLocaleString('en-BD')}`}
                />
              }
            />
            <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
              {formattedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

interface TopCategoriesProps {
  data: Array<{ category: string; amount: number }>
}

export function TopCategories({ data }: TopCategoriesProps) {
  const chartColors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6']

  const formattedData = data.map((item, index) => ({
    category: categoryLabels[item.category] || item.category,
    amount: item.amount,
    fill: categoryColors[item.category] || chartColors[index % chartColors.length],
  }))

  const chartConfig = formattedData.reduce((acc, item, index) => {
    acc[item.category] = {
      label: item.category,
      color: categoryColors[data[index].category] || chartColors[index % chartColors.length],
    }
    return acc
  }, {} as any)

  const topCategory = formattedData.length > 0 ? formattedData[0] : null

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle>Top Categories</CardTitle>
            <CardDescription>Your highest spending categories</CardDescription>
          </div>
          {topCategory && (
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Highest</p>
              <p className="text-lg font-semibold">{topCategory.category}</p>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[350px] w-full">
          <BarChart data={formattedData} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `৳${value.toLocaleString('en-BD', { notation: 'compact' })}`}
              className="text-xs"
            />
            <YAxis
              dataKey="category"
              type="category"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={140}
              className="text-xs"
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => `৳${Number(value).toLocaleString('en-BD')}`}
                />
              }
            />
            <Bar dataKey="amount" radius={[0, 8, 8, 0]}>
              {formattedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

interface WeeklyComparisonProps {
  data: {
    thisWeek: number
    lastWeek: number
    change: number
  }
}

export function WeeklyComparison({ data }: WeeklyComparisonProps) {
  const isIncrease = data.change > 0

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Comparison</CardTitle>
        <CardDescription>This week vs last week</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">This Week</p>
              <p className="text-2xl font-bold">
                ৳{data.thisWeek.toLocaleString('en-BD')}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Last Week</p>
              <p className="text-2xl font-bold">
                ৳{data.lastWeek.toLocaleString('en-BD')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isIncrease ? (
              <TrendingUp className="h-5 w-5 text-red-500" />
            ) : (
              <TrendingDown className="h-5 w-5 text-green-500" />
            )}
            <span
              className={`text-lg font-semibold ${
                isIncrease ? 'text-red-500' : 'text-green-500'
              }`}
            >
              {Math.abs(data.change).toFixed(1)}%{' '}
              {isIncrease ? 'increase' : 'decrease'}
            </span>
          </div>

          <p className="text-sm text-muted-foreground">
            {isIncrease
              ? "You're spending more this week. Consider reviewing your expenses."
              : "Great job! You're spending less this week."}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
