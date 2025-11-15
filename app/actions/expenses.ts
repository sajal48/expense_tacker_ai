'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import type { Expense, ExpenseInsert, ExpenseUpdate } from '@/types/database'

export async function getExpenses() {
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

  if (error) {
    return { error: error.message }
  }

  return { data: data as Expense[] }
}

export async function createExpense(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const expense: ExpenseInsert = {
    user_id: user.id,
    amount: parseFloat(formData.get('amount') as string),
    category: formData.get('category') as ExpenseInsert['category'],
    description: formData.get('description') as string,
    date: formData.get('date') as string,
    payment_method: formData.get('payment_method') as ExpenseInsert['payment_method'],
    notes: (formData.get('notes') as string) || null,
  }

  // @ts-ignore - Supabase type inference issue
  const { error } = await supabase.from('expenses').insert([expense])

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/expenses')
  return { success: true }
}

export async function updateExpense(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const expense: ExpenseUpdate = {
    amount: parseFloat(formData.get('amount') as string),
    category: formData.get('category') as ExpenseUpdate['category'],
    description: formData.get('description') as string,
    date: formData.get('date') as string,
    payment_method: formData.get('payment_method') as ExpenseUpdate['payment_method'],
    notes: (formData.get('notes') as string) || null,
  }

  // @ts-ignore - Supabase type inference issue
  const { error } = await supabase.from('expenses').update(expense).eq('id', id).eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/expenses')
  return { success: true }
}

export async function deleteExpense(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/expenses')
  return { success: true }
}

export async function getExpenseStats() {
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

  // Type the expenses data
  const typedExpenses = expenses as Array<{ amount: number | string; category: string; date: string }>

  // Calculate stats
  const total = typedExpenses.reduce((sum, exp) => sum + Number(exp.amount), 0)
  const count = typedExpenses.length

  // This month's expenses
  const now = new Date()
  const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]
  const thisMonth = typedExpenses.filter(exp => exp.date >= firstDayOfMonth)
  const monthTotal = thisMonth.reduce((sum, exp) => sum + Number(exp.amount), 0)

  // Category breakdown
  const byCategory = typedExpenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount)
    return acc
  }, {} as Record<string, number>)

  return {
    data: {
      total,
      count,
      monthTotal,
      monthCount: thisMonth.length,
      byCategory,
    }
  }
}
