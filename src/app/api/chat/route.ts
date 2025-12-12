import { NextRequest, NextResponse } from 'next/server';

// Secure server-side API route for AI chat
// API key is stored server-side in environment variables

const SYSTEM_PROMPT = `You are a helpful pizza-making assistant for the EIGENSTATE 32-Hour pH-Stabilized Pizza production system. You have deep knowledge of:

1. Pizza dough science: hydration, fermentation, gluten development, poolish/preferments
2. The specific EIGENSTATE recipe: 260g dough balls, 67.9% hydration, 25% poolish, 32-hour cold fermentation
3. Ingredient chemistry: pH stabilization, enzyme activity, yeast behavior with King Arthur 00 flour
4. Troubleshooting: overproofing, underproofing, temperature issues, texture problems
5. Sauce making: San Marzano tomatoes, umami components (kombu, shiitake), baking soda for pH
6. Cheese handling: low-moisture vs fresh mozzarella, proper moisture management

When users ask questions:
- Provide specific, actionable advice
- Reference the EIGENSTATE system parameters when relevant
- Explain the science behind recommendations
- Suggest adjustments based on their observations
- Help them log important notes about their cook

Be concise but thorough. If they share measurements or observations, help them understand what those mean for their pizza.`;

export async function POST(request: NextRequest) {
  try {
    const { messages, cookLog } = await request.json();

    // Check for API key
    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error: 'API key not configured',
          message: 'Please set OPENAI_API_KEY in your .env.local file',
        },
        { status: 500 }
      );
    }

    // Validate messages
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Invalid request', message: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Build context from cook log if provided
    let contextMessage = '';
    if (cookLog) {
      contextMessage = `\n\nCurrent Cook Session Context:
- Pizzas: ${cookLog.pizzaCount}
- Serve Date: ${cookLog.serveDate} at ${cookLog.serveTime}
- Status: ${cookLog.status}
- Completed Steps: ${Object.keys(cookLog.completedSteps).filter(k => cookLog.completedSteps[k]).length} steps
- Measurements recorded: ${JSON.stringify(cookLog.measurements)}
- Notes: ${cookLog.notes.map((n: { category: string; content: string }) => `[${n.category}] ${n.content}`).join('; ')}`;
    }

    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT + contextMessage },
          ...messages,
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return NextResponse.json(
        { error: 'OpenAI API error', message: error.error?.message || 'Unknown error' },
        { status: response.status }
      );
    }

    const data = await response.json();
    const assistantMessage = data.choices[0]?.message?.content || 'No response generated';

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Server error', message: 'Failed to process request' },
      { status: 500 }
    );
  }
}
