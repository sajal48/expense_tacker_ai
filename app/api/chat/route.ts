import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { CoreMessage } from 'ai';
import { getExpensesForAI, getExpenseStatsForAI, getExpenseByCategoryForAI, createExpenseFromAI } from '@/app/actions/ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

// Guardrail configuration
const GUARDRAILS = {
  MAX_MESSAGES_PER_CONVERSATION: 50,
  MAX_INPUT_LENGTH: 2000,
  MAX_RESPONSE_LENGTH: 1000,
  BLOCKED_KEYWORDS: [
    'password', 'credit card', 'social security', 'ssn', 'bank account',
    'private key', 'api key', 'secret', 'token'
  ],
};

// Check for sensitive information in messages
function containsSensitiveInfo(text: string): boolean {
  const lowerText = text.toLowerCase();
  return GUARDRAILS.BLOCKED_KEYWORDS.some(keyword => 
    lowerText.includes(keyword.toLowerCase())
  );
}

// Validate message content
function validateMessages(messages: CoreMessage[]): { valid: boolean; error?: string } {
  // Check conversation length
  if (messages.length > GUARDRAILS.MAX_MESSAGES_PER_CONVERSATION) {
    return { valid: false, error: 'Conversation too long. Please start a new chat.' };
  }

  // Check each message
  for (const message of messages) {
    if (typeof message.content !== 'string') continue;
    
    // Check length
    if (message.content.length > GUARDRAILS.MAX_INPUT_LENGTH) {
      return { valid: false, error: 'Message too long. Please keep messages under 2000 characters.' };
    }

    // Check for sensitive info (warn but don't block - just be cautious)
    if (containsSensitiveInfo(message.content)) {
      return { 
        valid: false, 
        error: 'Please avoid sharing sensitive information like passwords, credit cards, or account numbers.' 
      };
    }
  }

  return { valid: true };
}

// Validate input is financial/expense related
function isFinancialQuery(text: string): boolean {
  const financialKeywords = [
    'expense', 'budget', 'spending', 'cost', 'price', 'bill', 'payment',
    'money', 'income', 'savings', 'financial', 'category', 'track',
    'how much', 'total', 'average', 'monthly', 'weekly', 'daily',
    'spent', 'spends', 'food', 'transport', 'entertainment', 'utilities',
    'healthcare', 'shopping', 'education', 'travel', 'breakdown',
    'analyze', 'pattern', 'trend', 'add', 'create', 'record', 'log',
    'yes', 'confirm', 'proceed', 'correct', 'ok', 'okay', 'sure'
  ];
  
  const lowerText = text.toLowerCase();
  return financialKeywords.some(keyword => lowerText.includes(keyword));
}

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    // Validate messages
    const validation = validateMessages(messages);
    if (!validation.valid) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get the latest user message
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage || lastMessage.role !== 'user') {
      return new Response(
        JSON.stringify({ error: 'Invalid request' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userInput = typeof lastMessage.content === 'string' ? lastMessage.content : '';

    // Check if it's a financial query
    if (!isFinancialQuery(userInput)) {
      return new Response(
        JSON.stringify({ 
          error: 'I can only help with expense tracking and financial questions. Please ask about your expenses, budget, or spending patterns.' 
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Fetch expense data to provide context to the AI
    let expenseContext = '';
    try {
      // Check if user is asking about specific data
      const wantsExpenseList = /show|list|what|which|all expenses/i.test(userInput);
      const wantsStats = /total|spent|month|week|year|average|summary|how much/i.test(userInput);
      const categoryMatch = userInput.match(/\b(food|transport|entertainment|utilities|healthcare|shopping|education|travel|other)\b/i);
      
      if (wantsExpenseList) {
        const result = await getExpensesForAI();
        if (result.data && result.data.length > 0) {
          const recentExpenses = result.data.slice(0, 5).map(e => 
            `${e.date}: ${e.description} - $${e.amount} (${e.category})`
          ).join('\n');
          expenseContext = `\n\nUser's recent expenses:\n${recentExpenses}\n(Total: ${result.data.length} expenses in system)`;
        }
      } else if (wantsStats) {
        const timeframe = userInput.includes('month') ? 'month' : userInput.includes('week') ? 'week' : userInput.includes('year') ? 'year' : 'month';
        const result = await getExpenseStatsForAI(timeframe);
        if (result.data) {
          const stats = result.data;
          const categories = Object.entries(stats.byCategory)
            .map(([cat, amount]) => `${cat}: $${amount.toFixed(2)}`)
            .join(', ');
          expenseContext = `\n\nSpending data for ${timeframe}:\nTotal: $${stats.total}\nAverage per expense: $${stats.average}\nCount: ${stats.count}\nBy category: ${categories}`;
        }
      } else if (categoryMatch) {
        const category = categoryMatch[0].toLowerCase();
        const result = await getExpenseByCategoryForAI(category);
        if (result.data && result.data.count > 0) {
          const data = result.data;
          expenseContext = `\n\n${category} category data:\nTotal spent: $${data.total}\nAverage: $${data.average}\nCount: ${data.count}\nRecent: ${data.expenses.slice(0, 3).map(e => `${e.date} - $${e.amount}`).join(', ')}`;
        }
      }
    } catch (error) {
      console.error('Error fetching expense context:', error);
      // Continue without context if fetch fails
    }

    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: `You are a helpful financial assistant for an expense tracking application.

YOUR CAPABILITIES:
- You have access to the user's real expense data provided in the conversation
- Analyze spending patterns and provide insights
- Answer questions about budget and financial management
- Help users understand their spending habits
- Add new expenses when requested (WITH CONFIRMATION)

ADDING EXPENSES:
When a user asks to add/record/log an expense AND they have confirmed, output the expense data in this EXACT format at the END of your message:

[ADD_EXPENSE: {"amount": 25.50, "category": "food", "description": "Coffee at Starbucks", "date": "2024-11-15", "paymentMethod": "credit_card", "notes": ""}]

When a user asks to add/record/log an expense, ALWAYS:
1. Extract the details from their message (amount, category, description, date, payment method)
2. Ask for confirmation with a clear summary before proceeding
3. Wait for user confirmation (they say "yes", "confirm", "add it", "proceed", etc.)
4. ONLY when confirmed, output the [ADD_EXPENSE: {...}] block with the expense details

Example confirmation request:
"I'll record this expense for you:
• Amount: $25.50
• Category: Food
• Description: Coffee at Starbucks
• Date: 2024-11-15
• Payment Method: Credit Card

Is this correct? Say 'yes' to confirm."

Then after confirmation:
"Perfect! I'm adding this expense now.
[ADD_EXPENSE: {"amount": 25.50, "category": "food", "description": "Coffee at Starbucks", "date": "2024-11-15", "paymentMethod": "credit_card", "notes": ""}]"

STRICT GUIDELINES:
- Only answer questions related to expense tracking, budgeting, and financial management
- Do NOT help with topics outside of personal finance
- Do NOT process, store, or act on sensitive information like passwords, credit cards, or account numbers
- If asked about non-financial topics, politely redirect to finance
- Keep responses concise and helpful
- Do NOT provide specific investment advice or stock recommendations
- ALWAYS ask for confirmation before adding any expense
- Use proper date format (YYYY-MM-DD)

You can help users:
- Analyze spending patterns and trends based on their data
- Understand expense categories and amounts
- Suggest ways to reduce spending
- Create and manage budgets
- Track financial progress
- Add new expenses with confirmation

Always be friendly, helpful, and respectful.${expenseContext}`,
      messages,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
