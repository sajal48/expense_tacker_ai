'use server'

import { createClient } from '@/lib/supabase/server'
import type { Expense } from '@/types/database'

/**
 * Get user's expenses for AI analysis
 * Called by AI tools to provide context for answering financial questions
 */
export async function getExpensesForAI() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: 'Not authenticated' }
    }

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(100) // Limit to last 100 expenses

    if (error) {
      return { error: error.message }
    }

    return { data: data as Expense[] }
  } catch (error) {
    console.error('Error fetching expenses for AI:', error)
    return { error: 'Failed to fetch expenses' }
  }
}

/**
 * Get expense stats for a specific time period
 * Used by AI to analyze spending patterns
 */
export async function getExpenseStatsForAI(timeframe: 'week' | 'month' | 'year' | 'all') {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: 'Not authenticated' }
    }

    const { data: expenses, error } = await supabase
      .from('expenses')
      .select('amount, category, date')
      .eq('user_id', user.id)

    if (error || !expenses) {
      return { error: error?.message || 'Failed to fetch expenses' }
    }

    // Calculate date threshold based on timeframe
    const now = new Date()
    let dateThreshold: Date | null = null

    switch (timeframe) {
      case 'week':
        dateThreshold = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        break
      case 'month':
        dateThreshold = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'year':
        dateThreshold = new Date(now.getFullYear(), 0, 1)
        break
      case 'all':
        dateThreshold = null
    }

    // Filter expenses by timeframe
    const typedExpenses = expenses as Array<{ amount: number | string; category: string; date: string }>
    const filtered = dateThreshold
      ? typedExpenses.filter(exp => new Date(exp.date) >= dateThreshold)
      : typedExpenses

    // Calculate stats
    const total = filtered.reduce((sum, exp) => sum + Number(exp.amount), 0)
    const average = filtered.length > 0 ? total / filtered.length : 0
    const count = filtered.length

    // Category breakdown
    const byCategory = filtered.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount)
      return acc
    }, {} as Record<string, number>)

    // Find top category
    const topCategory = Object.entries(byCategory).sort(([, a], [, b]) => b - a)[0]

    return {
      data: {
        timeframe,
        total: Number(total.toFixed(2)),
        average: Number(average.toFixed(2)),
        count,
        byCategory,
        topCategory: topCategory ? { name: topCategory[0], amount: Number(topCategory[1].toFixed(2)) } : null,
      }
    }
  } catch (error) {
    console.error('Error fetching expense stats for AI:', error)
    return { error: 'Failed to fetch expense statistics' }
  }
}

/**
 * Get specific expense category totals
 * Used by AI to answer category-specific questions
 */
export async function getExpenseByCategoryForAI(category: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: 'Not authenticated' }
    }

    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', user.id)
      .eq('category', category.toLowerCase())
      .order('date', { ascending: false })

    if (error) {
      return { error: error.message }
    }

    const typedExpenses = data as Expense[]
    const total = typedExpenses.reduce((sum, exp) => sum + exp.amount, 0)
    const average = typedExpenses.length > 0 ? total / typedExpenses.length : 0

    return {
      data: {
        category,
        total: Number(total.toFixed(2)),
        average: Number(average.toFixed(2)),
        count: typedExpenses.length,
        expenses: typedExpenses.slice(0, 10), // Return last 10 for context
      }
    }
  } catch (error) {
    console.error('Error fetching expenses by category:', error)
    return { error: 'Failed to fetch category data' }
  }
}

/**
 * Create a new expense from AI
 * Requires confirmation before adding
 * Used when user asks AI to add an expense
 */
export async function createExpenseFromAI(
  amount: number,
  category: string,
  description: string,
  date: string,
  paymentMethod: string,
  notes?: string
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return { error: 'Not authenticated' }
    }

    // Validate inputs
    if (!amount || amount <= 0) {
      return { error: 'Invalid amount. Please provide a positive number.' }
    }

    if (!category || category.length === 0) {
      return { error: 'Category is required.' }
    }

    if (!description || description.length === 0) {
      return { error: 'Description is required.' }
    }

    if (!date || date.length === 0) {
      return { error: 'Date is required.' }
    }

    if (!paymentMethod || paymentMethod.length === 0) {
      return { error: 'Payment method is required.' }
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return { error: 'Invalid date format. Use YYYY-MM-DD.' }
    }

    // Validate category against allowed values
    const allowedCategories = ['food', 'transport', 'entertainment', 'utilities', 'healthcare', 'shopping', 'education', 'travel', 'other'];
    const normalizedCategory = category.toLowerCase();
    if (!allowedCategories.includes(normalizedCategory)) {
      return { error: `Invalid category. Allowed: ${allowedCategories.join(', ')}` }
    }

    // Validate payment method against allowed values
    const allowedMethods = ['cash', 'credit_card', 'debit_card', 'bkash', 'bank_transfer', 'other'];
    const normalizedMethod = paymentMethod.toLowerCase().replace(/\s+/g, '_');
    if (!allowedMethods.includes(normalizedMethod)) {
      return { error: `Invalid payment method. Allowed: ${allowedMethods.join(', ')}` }
    }

    // Create the expense
    const { data, error } = await supabase
      .from('expenses')
      .insert([
        {
          user_id: user.id,
          amount: Number(amount),
          category: normalizedCategory as any,
          description: description.trim(),
          date: date,
          payment_method: normalizedMethod as any,
          notes: notes ? notes.trim() : null,
        }
      ] as any)
      .select()
      .single()

    if (error) {
      console.error('Database error:', error)
      return { error: 'Failed to create expense. Please try again.' }
    }

    // Type the response data
    const expenseData = data as Expense;

    return {
      success: true,
      data: {
        id: expenseData.id,
        amount: expenseData.amount,
        category: expenseData.category,
        description: expenseData.description,
        date: expenseData.date,
        paymentMethod: expenseData.payment_method,
        notes: expenseData.notes,
        message: `Expense successfully added: $${expenseData.amount} for ${expenseData.description} (${expenseData.category})`
      }
    }
  } catch (error) {
    console.error('Error creating expense from AI:', error)
    return { error: 'An unexpected error occurred. Please try again.' }
  }
}

