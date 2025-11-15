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
  food: 'hsl(var(--chart-1))',
  transport: 'hsl(var(--chart-2))',
  entertainment: 'hsl(var(--chart-3))',
  utilities: 'hsl(var(--chart-4))',
  healthcare: 'hsl(var(--chart-5))',
  shopping: 'hsl(var(--chart-1))',
  education: 'hsl(var(--chart-2))',
  travel: 'hsl(var(--chart-3))',
  other: 'hsl(var(--chart-4))',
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
    fill: categoryColors[item.name] || 'hsl(var(--chart-5))',
  }))

  const chartConfig = formattedData.reduce((acc, item, index) => {
    acc[item.category] = {
      label: item.category,
      color: `hsl(var(--chart-${(index % 5) + 1}))`,
    }
    return acc
  }, {} as any)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
        <CardDescription>Breakdown of expenses across categories</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <PieChart>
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
              outerRadius={80}
              label={({ category, percent }) => `${category}: ${(percent * 100).toFixed(0)}%`}
            >
              {formattedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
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
      color: 'hsl(var(--chart-1))',
    },
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Spending Trend</CardTitle>
        <CardDescription>Your expenses over the last 6 months</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `৳${value.toLocaleString('en-BD', { notation: 'compact' })}`}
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
              stroke="hsl(var(--chart-1))"
              strokeWidth={2}
              dot={{ fill: 'hsl(var(--chart-1))' }}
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
  const formattedData = data.map((item, index) => ({
    method: item.name.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
    amount: item.value,
    fill: `hsl(var(--chart-${(index % 5) + 1}))`,
  }))

  const chartConfig = formattedData.reduce((acc, item, index) => {
    acc[item.method] = {
      label: item.method,
      color: `hsl(var(--chart-${(index % 5) + 1}))`,
    }
    return acc
  }, {} as any)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment Methods</CardTitle>
        <CardDescription>Distribution across payment methods</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <BarChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="method"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `৳${value.toLocaleString('en-BD', { notation: 'compact' })}`}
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
  const formattedData = data.map((item, index) => ({
    category: categoryLabels[item.category] || item.category,
    amount: item.amount,
    fill: categoryColors[item.category] || `hsl(var(--chart-${(index % 5) + 1}))`,
  }))

  const chartConfig = formattedData.reduce((acc, item, index) => {
    acc[item.category] = {
      label: item.category,
      color: categoryColors[data[index].category] || `hsl(var(--chart-${(index % 5) + 1}))`,
    }
    return acc
  }, {} as any)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top 5 Categories</CardTitle>
        <CardDescription>Your highest spending categories</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px]">
          <BarChart data={formattedData} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              type="number"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `৳${value.toLocaleString('en-BD', { notation: 'compact' })}`}
            />
            <YAxis
              dataKey="category"
              type="category"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              width={120}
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
