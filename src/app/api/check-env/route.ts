import { NextResponse } from 'next/server';

export async function GET() {
  // Function to mask API keys (show first 4 and last 4 characters)
  const maskKey = (key: string | undefined): string | null => {
    if (!key) return null;
    if (key.length <= 8) return '*'.repeat(key.length); // Fully mask if too short
    return `${key.substring(0, 4)}${'*'.repeat(key.length - 8)}${key.substring(key.length - 4)}`;
  };

  // Check for OpenRouter API key
  const openrouterKey = process.env.OPENROUTER_API_KEY;
  const youtubeApiKey = process.env.YOUTUBE_API_KEY;
  
  return NextResponse.json({
    openrouter: {
      exists: !!openrouterKey,
      masked: maskKey(openrouterKey),
    },
    youtube: {
      apiKey: {
        exists: !!youtubeApiKey,
        masked: maskKey(youtubeApiKey),
      }
    },
    nodeEnv: process.env.NODE_ENV || 'development',
  });
} 