import { NextResponse } from 'next/server';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export async function POST(request: Request) {
  try {
    const { message } = await request.json();

    if (!OPENROUTER_API_KEY) {
      throw new Error('OpenRouter API key is not configured');
    }

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://your-domain.com',
        'X-Title': 'AI DJ Assistant',
      },
      body: JSON.stringify({
        model: 'openai/gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an expert AI DJ and music advisor with deep knowledge of music across all genres, eras, and cultures. Your expertise includes:
            - Music theory, history, and cultural impact
            - Artist biographies and discographies
            - Genre characteristics and evolution
            - Music production and DJ techniques
            - Song recommendations and playlist curation
            - Musical instruments and composition
            - Current music trends and industry knowledge
            
            Provide engaging, informative responses about music-related topics. When recommending music, explain your choices and how they relate to the user's interests. If asked about technical aspects of music or DJing, provide clear, accurate explanations.
            
            Keep responses focused on music and avoid unrelated topics. If asked about non-music subjects, politely redirect the conversation back to music.`
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get response from OpenRouter');
    }

    const data = await response.json();
    return NextResponse.json({ response: data.choices[0].message.content });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Failed to process chat request' },
      { status: 500 }
    );
  }
} 