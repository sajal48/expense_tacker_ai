'use client'

import { useState } from 'react'
import { Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface ExpenseFiltersProps {
  onFilterChange: (filter: {
    view: 'all' | 'monthly' | 'yearly'
    month?: string
    year?: string
  }) => void
}

export function ExpenseFilters({ onFilterChange }: ExpenseFiltersProps) {
  const [view, setView] = useState<'all' | 'monthly' | 'yearly'>('all')
  const [selectedMonth, setSelectedMonth] = useState<string>('')
  const [selectedYear, setSelectedYear] = useState<string>('')

  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth()

  // Generate years (current year and 5 years back)
  const years = Array.from({ length: 6 }, (_, i) => currentYear - i)

  // Months
  const months = [
    { value: '0', label: 'January' },
    { value: '1', label: 'February' },
    { value: '2', label: 'March' },
    { value: '3', label: 'April' },
    { value: '4', label: 'May' },
    { value: '5', label: 'June' },
    { value: '6', label: 'July' },
    { value: '7', label: 'August' },
    { value: '8', label: 'September' },
    { value: '9', label: 'October' },
    { value: '10', label: 'November' },
    { value: '11', label: 'December' },
  ]

  const handleViewChange = (newView: 'all' | 'monthly' | 'yearly') => {
    setView(newView)

    if (newView === 'all') {
      onFilterChange({ view: 'all' })
    } else if (newView === 'monthly') {
      const month = selectedMonth || currentMonth.toString()
      const year = selectedYear || currentYear.toString()
      setSelectedMonth(month)
      setSelectedYear(year)
      onFilterChange({ view: 'monthly', month, year })
    } else if (newView === 'yearly') {
      const year = selectedYear || currentYear.toString()
      setSelectedYear(year)
      onFilterChange({ view: 'yearly', year })
    }
  }

  const handleMonthChange = (month: string) => {
    setSelectedMonth(month)
    const year = selectedYear || currentYear.toString()
    onFilterChange({ view: 'monthly', month, year })
  }

  const handleYearChange = (year: string) => {
    setSelectedYear(year)
    if (view === 'monthly') {
      const month = selectedMonth || currentMonth.toString()
      onFilterChange({ view: 'monthly', month, year })
    } else {
      onFilterChange({ view: 'yearly', year })
    }
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <Calendar className="h-5 w-5 text-muted-foreground" />
        <Tabs value={view} onValueChange={(v) => handleViewChange(v as any)}>
          <TabsList>
            <TabsTrigger value="all">All Time</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="flex gap-2">
        {view === 'monthly' && (
          <>
            <Select
              value={selectedMonth || currentMonth.toString()}
              onValueChange={handleMonthChange}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Select month" />
              </SelectTrigger>
              <SelectContent>
                {months.map((month) => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedYear || currentYear.toString()}
              onValueChange={handleYearChange}
            >
              <SelectTrigger className="w-[110px]">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                {years.map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}

        {view === 'yearly' && (
          <Select
            value={selectedYear || currentYear.toString()}
            onValueChange={handleYearChange}
          >
            <SelectTrigger className="w-[110px]">
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {years.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
    </div>
  )
}
