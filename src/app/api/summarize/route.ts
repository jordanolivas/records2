import { NextRequest, NextResponse } from 'next/server';
import { CookLog } from '@/types';

// Secure server-side API route for AI summarization

export async function POST(request: NextRequest) {
  try {
    const { cookLog } = await request.json() as { cookLog: CookLog };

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

    if (!cookLog) {
      return NextResponse.json(
        { error: 'Invalid request', message: 'Cook log is required' },
        { status: 400 }
      );
    }

    // Build summary context
    const completedStepsCount = Object.keys(cookLog.completedSteps).filter(
      k => cookLog.completedSteps[k]
    ).length;

    const measurements = Object.entries(cookLog.measurements)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');

    const notes = cookLog.notes
      .map(n => `[${n.category}${n.stepId ? ` - Step ${n.stepId}` : ''}] ${n.content}`)
      .join('\n');

    const prompt = `Summarize this pizza cook session. Focus on:
1. Key observations and adjustments made
2. Any issues encountered and how they were handled
3. Measurements that deviated from targets
4. Recommendations for next time

Cook Session:
- Pizzas: ${cookLog.pizzaCount}
- Serve Date: ${cookLog.serveDate}
- Status: ${cookLog.status}
- Completed Steps: ${completedStepsCount}

Measurements Recorded:
${measurements || 'None recorded'}

Notes:
${notes || 'No notes recorded'}

Provide a concise summary (2-3 paragraphs) that would be helpful for future reference.`;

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
          {
            role: 'system',
            content: 'You are a helpful assistant that summarizes pizza-making sessions. Be concise and focus on actionable insights.',
          },
          { role: 'user', content: prompt },
        ],
        max_tokens: 500,
        temperature: 0.5,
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
    const summary = data.choices[0]?.message?.content || 'Unable to generate summary';

    return NextResponse.json({ summary });
  } catch (error) {
    console.error('Summarize API error:', error);
    return NextResponse.json(
      { error: 'Server error', message: 'Failed to process request' },
      { status: 500 }
    );
  }
}
