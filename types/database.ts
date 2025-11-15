// Database Types for Expense Tracker

export type User = {
  id: string
  email: string
  name: string | null
  avatar_url?: string | null
  created_at: string
  updated_at: string
}

export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'entertainment'
  | 'utilities'
  | 'healthcare'
  | 'shopping'
  | 'education'
  | 'travel'
  | 'other'

export type PaymentMethod =
  | 'cash'
  | 'credit_card'
  | 'debit_card'
  | 'bkash'
  | 'bank_transfer'
  | 'other'

export type Expense = {
  id: string
  user_id: string
  amount: number
  category: ExpenseCategory
  description: string
  date: string
  payment_method: PaymentMethod
  notes?: string | null
  created_at: string
  updated_at: string
}

// Relation type for Expense with User data
export type ExpenseWithUser = Expense & {
  user: User
}

// Insert types (omit auto-generated fields)
export type UserInsert = Omit<User, 'id' | 'created_at' | 'updated_at'>

export type ExpenseInsert = Omit<Expense, 'id' | 'created_at' | 'updated_at'>

// Update types (all fields optional except id)
export type UserUpdate = Partial<Omit<User, 'id' | 'created_at'>>

export type ExpenseUpdate = Partial<Omit<Expense, 'id' | 'user_id' | 'created_at'>>

// Filter/Query types
export type ExpenseFilters = {
  category?: ExpenseCategory
  payment_method?: PaymentMethod
  date_from?: string
  date_to?: string
  min_amount?: number
  max_amount?: number
}

// Database schema type for Supabase
export type Database = {
  public: {
    Tables: {
      users: {
        Row: User
        Insert: UserInsert
        Update: UserUpdate
      }
      expenses: {
        Row: Expense
        Insert: ExpenseInsert
        Update: ExpenseUpdate
      }
    }
  }
}
