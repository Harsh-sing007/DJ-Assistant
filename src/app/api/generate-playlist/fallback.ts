// Fallback genres for common moods
interface MoodMap {
  [key: string]: string[];
}

export const moodToGenreMap: MoodMap = {
  // Energetic/Active Moods
  "workout": ["electronic", "dance", "hip hop", "rock", "pop"],
  "gym": ["electronic", "dance", "hip hop", "rock", "pop"],
  "energetic": ["electronic", "dance", "rock", "pop", "hip hop"],
  "party": ["dance", "electronic", "pop", "hip hop", "r&b"],
  "dance": ["dance", "electronic", "pop", "disco", "house"],
  "running": ["electronic", "rock", "pop", "hip hop", "drum and bass"],
  "exercise": ["electronic", "pop", "rock", "hip hop", "dance"],
  
  // Relaxed Moods
  "relaxed": ["ambient", "acoustic", "chillout", "jazz", "classical"],
  "chill": ["lofi", "chillout", "ambient", "acoustic", "indie"],
  "calm": ["ambient", "classical", "acoustic", "piano", "chillout"],
  "peaceful": ["ambient", "classical", "acoustic", "piano", "meditation"],
  "meditation": ["ambient", "new age", "classical", "meditation", "nature sounds"],
  "sleep": ["ambient", "classical", "soft", "lullaby", "piano"],
  "study": ["lofi", "classical", "ambient", "instrumental", "piano"],
  "focus": ["lofi", "ambient", "classical", "instrumental", "minimal"],
  
  // Emotional Moods
  "sad": ["ballad", "indie", "acoustic", "blues", "soul"],
  "happy": ["pop", "upbeat", "happy", "dance", "disco"],
  "romantic": ["love songs", "r&b", "soul", "ballad", "jazz"],
  "melancholic": ["blues", "indie", "post-rock", "ambient", "classical"],
  "nostalgic": ["80s", "70s", "classic rock", "oldies", "retro"],
  
  // Time of Day
  "morning": ["upbeat", "pop", "indie", "acoustic", "jazz"],
  "evening": ["jazz", "lounge", "ambient", "chillout", "acoustic"],
  "night": ["electronic", "dance", "ambient", "downtempo", "trip hop"],
  "late night": ["lofi", "jazz", "ambient", "downtempo", "electronic"],
  
  // Situational
  "driving": ["rock", "pop", "electronic", "indie", "alternative"],
  "road trip": ["rock", "indie", "alternative", "pop", "classic rock"],
  "beach": ["reggae", "pop", "surf rock", "tropical house", "acoustic"],
  "dinner": ["jazz", "lounge", "bossa nova", "instrumental", "classical"],
  "reading": ["classical", "ambient", "instrumental", "piano", "acoustic"],
  "coding": ["lofi", "electronic", "ambient", "instrumental", "synthwave"],
  "gaming": ["electronic", "rock", "soundtrack", "synthwave", "dubstep"],
  
  // Default
  "default": ["pop", "rock", "electronic", "indie", "hip hop"]
};

// Find matching mood or similar mood
export function findMatchingGenres(userMood: string): string[] {
  userMood = userMood.toLowerCase().trim();
  
  // Direct match
  if (moodToGenreMap[userMood]) {
    return moodToGenreMap[userMood];
  }
  
  // Check for partial matches
  for (const mood in moodToGenreMap) {
    if (userMood.includes(mood) || mood.includes(userMood)) {
      return moodToGenreMap[mood];
    }
  }
  
  // Return default genres
  return moodToGenreMap.default;
}

// Generate a search query based on mood
export function generateFallbackQuery(userMood: string): string {
  const genres = findMatchingGenres(userMood);
  const randomGenre = genres[Math.floor(Math.random() * genres.length)];
  
  // Keep the query short and focused to avoid hitting Spotify's length limit
  // and to make the search more relevant
  const cleanMood = userMood.trim().split(' ')[0]; // Take just the first word
  const query = `${randomGenre} ${cleanMood}`;
  
  // Ensure it doesn't exceed 250 chars (Spotify's limit)
  return query.length > 250 ? query.substring(0, 250) : query;
} 