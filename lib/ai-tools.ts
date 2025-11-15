/**
 * This file documents the AI expense tools available to the chat assistant.
 * These tools are server actions that the chat can use to provide intelligent
 * answers about user expenses.
 * 
 * Available tools:
 * 1. getExpensesForAI() - Get all user expenses
 * 2. getExpenseStatsForAI(timeframe) - Get stats for a time period
 * 3. getExpenseByCategoryForAI(category) - Get spending by category
 * 
 * The chat assistant can use these to answer questions like:
 * - "How much have I spent this month?"
 * - "What's my highest spending category?"
 * - "How have my expenses changed over time?"
 */

import type { Expense, ExpenseCategory } from '@/types/database'

export interface ExpenseStats {
  timeframe: 'week' | 'month' | 'year' | 'all'
  total: number
  average: number
  count: number
  byCategory: Record<string, number>
  topCategory: { name: string; amount: number } | null
}

export interface ExpenseCategoryData {
  category: string
  total: number
  average: number
  count: number
  expenses: Expense[]
}

/**
 * Example of how the chat might use these tools internally
 */
export async function exampleChatUsage() {
  // Example 1: Answer "How much have I spent this month?"
  // The chat would call: getExpenseStatsForAI('month')
  // Then analyze the returned stats to answer the question

  // Example 2: Answer "What am I spending the most on?"
  // The chat would call: getExpensesForAI()
  // Then analyze categories to find the highest spend

  // Example 3: Answer "Show me my food expenses"
  // The chat would call: getExpenseByCategoryForAI('food')
  // Then provide specific details about food spending
}
