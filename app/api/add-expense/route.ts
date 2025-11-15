import { createExpenseFromAI } from '@/app/actions/ai';

export async function POST(req: Request) {
  try {
    const { amount, category, description, date, paymentMethod, notes } = await req.json();

    // Validate required fields
    if (!amount || !category || !description || !date || !paymentMethod) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Call the AI action to create the expense
    const result = await createExpenseFromAI(
      amount,
      category,
      description,
      date,
      paymentMethod,
      notes
    );

    if (result.error) {
      return new Response(
        JSON.stringify({ error: result.error }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify(result),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in add-expense API:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
