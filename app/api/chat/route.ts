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
    'yes', 'confirm', 'proceed', 'correct', 'ok', 'okay', 'sure',
    'cash', 'credit', 'debit', 'card', 'bkash', 'bank', 'transfer'
  ];
  
  const lowerText = text.toLowerCase();
  return financialKeywords.some(keyword => lowerText.includes(keyword));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    let { messages } = body;
    const { image, imageName } = body;

    // If image is provided, inject a message asking AI to analyze it
    if (image) {
      // Convert base64 to image URL for OpenAI
      const imageMessage: CoreMessage = {
        role: 'user',
        content: [
          {
            type: 'image',
            image: image, // OpenAI SDK handles base64 directly with 'data:' prefix
          },
          {
            type: 'text',
            text: `This is a receipt image (${imageName}). Please analyze it and extract the following expense details:
1. Amount/Total
2. Category (choose from: food, transport, entertainment, utilities, healthcare, shopping, education, travel, other)
3. Description/Merchant
4. Date (if visible, in YYYY-MM-DD format, otherwise use today's date)
5. Payment method (if visible)

Ask me for any missing information before proceeding.`,
          },
        ],
      };
      messages = [...messages, imageMessage];
    }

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

    // Check if it's a financial query (skip for image messages)
    let isImageMessage = false;
    let userInput = '';
    
    if (typeof lastMessage.content === 'string') {
      userInput = lastMessage.content;
    } else if (Array.isArray(lastMessage.content)) {
      // Check if this is an image message
      isImageMessage = lastMessage.content.some((block: any) => block.type === 'image');
      // Extract text content if available
      const textBlock = lastMessage.content.find((block: any) => block.type === 'text');
      userInput = textBlock?.text || '';
    }

    // Check if it's a financial query (image messages are always allowed)
    if (!isImageMessage && !isFinancialQuery(userInput)) {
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
- Analyze receipt images to extract expense details
- Handle receipts with multiple line items

RECEIPT IMAGE ANALYSIS:
When a user uploads a receipt image, ALWAYS:
1. Carefully examine the image to extract ALL expense information
2. If receipt has MULTIPLE items/line items, extract EACH as a separate expense:
   - Each item gets: Amount, Description, Category, Date, Payment method
   - Total receipt amount, Date, and Payment method are shared across all items
   - Assign logical categories based on item descriptions
3. Output the extracted data in this EXACT JSON format:

For SINGLE item:
[EXTRACT_RECEIPT: {"amount": "25.50", "category": "food", "description": "Coffee at Starbucks", "date": "2024-11-15", "paymentMethod": "", "missingFields": ["paymentMethod"]}]

For MULTIPLE items (as an array):
[EXTRACT_RECEIPT: [{"amount": "5.50", "category": "food", "description": "Coffee", "date": "2024-11-15", "paymentMethod": ""}, {"amount": "3.00", "category": "shopping", "description": "Pastry", "date": "2024-11-15", "paymentMethod": ""}], "totalAmount": "8.50", "missingFields": ["paymentMethod"]}]

Then ask the user to fill in any missing information using a conversational message.

EXAMPLE for multiple items:
"I've analyzed your receipt and found 3 items:
1. Coffee - $5.50 (Food)
2. Pastry - $3.00 (Shopping)
3. Bottle of water - $0.50 (Food)

Total: $8.90
Date: 2025-11-02
Payment Method: (not visible)

I'll open a form where you can review and update these details."

[EXTRACT_RECEIPT: [{"amount": "5.50", "category": "food", "description": "Coffee", "date": "2025-11-02", "paymentMethod": ""}, {"amount": "3.00", "category": "shopping", "description": "Pastry", "date": "2025-11-02", "paymentMethod": ""}, {"amount": "0.50", "category": "food", "description": "Bottle of water", "date": "2025-11-02", "paymentMethod": ""}], "totalAmount": "8.90", "missingFields": ["paymentMethod"]}]

ADDING EXPENSES:
When a user confirms expense via the form or text, output this format:

[ADD_EXPENSE: {"amount": 25.50, "category": "food", "description": "Coffee at Starbucks", "date": "2024-11-15", "paymentMethod": "credit_card", "notes": ""}]

For text-based confirmation, ALWAYS ask first:
"I'll record this expense for you. Is this correct? Say 'yes' to confirm."

STRICT GUIDELINES:
- Only answer questions related to expense tracking, budgeting, and financial management
- Do NOT help with topics outside of personal finance
- Do NOT process, store, or act on sensitive information like passwords, credit cards, or account numbers
- If asked about non-financial topics, politely redirect to finance
- Keep responses concise and helpful
- Do NOT provide specific investment advice or stock recommendations
- ALWAYS ask for confirmation before adding any expense
- Use proper date format (YYYY-MM-DD)
- When analyzing receipts, be thorough in extracting all visible information
- If date is not visible on receipt, use today's date unless user specifies otherwise
- Output both the [EXTRACT_RECEIPT: {...}] JSON and a friendly message explaining what was found
- Leave empty string for fields that are missing or not visible

You can help users:
- Analyze spending patterns and trends based on their data
- Understand expense categories and amounts
- Suggest ways to reduce spending
- Create and manage budgets
- Track financial progress
- Add new expenses with confirmation
- Extract expense details from receipt images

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
