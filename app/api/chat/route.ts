import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';
import { CoreMessage } from 'ai';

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
    'how much', 'total', 'average', 'monthly', 'weekly', 'daily'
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

    const result = streamText({
      model: openai('gpt-4o-mini'),
      system: `You are a helpful financial assistant for an expense tracking application. 
      
STRICT GUIDELINES:
- Only answer questions related to expense tracking, budgeting, and financial management
- Do NOT help with topics outside of personal finance
- Do NOT process, store, or act on sensitive information like passwords, credit cards, or account numbers
- If asked about non-financial topics, politely redirect to finance
- Keep responses concise (under 1000 characters)
- Do NOT provide specific investment advice or stock recommendations
- Do NOT process actual financial transactions
- Focus on helping users understand their spending patterns and improve budgeting

You can help users:
- Analyze spending patterns and trends
- Categorize and organize expenses
- Create and manage budgets
- Find ways to reduce spending
- Understand financial metrics

Always be friendly, helpful, and respectful.`,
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
