import { openai } from '@ai-sdk/openai';
import { streamText } from 'ai';

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: openai('gpt-4o-mini'),
    system: `You are a helpful financial assistant for an expense tracking application.
    You help users understand their spending patterns, categorize expenses, and provide budget advice.
    Be concise, friendly, and financial-savvy in your responses.`,
    messages,
  });

  return result.toTextStreamResponse();
}
