// YouTube Music API service

// We'll use the YouTube Data API v3
// This requires a Google API key with YouTube Data API enabled

export interface YouTubeTrack {
  id: string;
  title: string;
  artist: string;
  thumbnailUrl: string;
  videoId: string;
}

export async function searchYouTubeMusic(query: string): Promise<YouTubeTrack[]> {
  try {
    // For testing without API key, we'll use a simple fetch to search YouTube
    const response = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=15&q=${encodeURIComponent(query + " music")}&type=video&key=${process.env.YOUTUBE_API_KEY || ''}`);
    
    if (!response.ok) {
      throw new Error('YouTube API request failed');
    }
    
    const data = await response.json();
    
    // Map the YouTube results to our track format
    const tracks: YouTubeTrack[] = data.items.map((item: any) => ({
      id: item.id.videoId,
      title: item.snippet.title,
      artist: extractArtistFromTitle(item.snippet.title),
      thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
      videoId: item.id.videoId
    }));
    
    return tracks;
  } catch (error) {
    console.error('YouTube search error:', error);
    return useFallbackResults(query);
  }
}

// Extract artist name from YouTube video title (best effort)
function extractArtistFromTitle(title: string): string {
  // Common patterns in YouTube music titles
  const patterns = [
    // "Artist - Title" format
    /^(.*?)\s-\s.*$/,
    // "Artist | Title" format
    /^(.*?)\s\|\s.*$/,
    // "Artist: Title" format
    /^(.*?):\s.*$/,
    // "Title by Artist" format
    /.*\sby\s(.*)$/i
  ];
  
  for (const pattern of patterns) {
    const match = title.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  
  // If no pattern matches, return first part or whole title
  const parts = title.split(' - ');
  return parts.length > 1 ? parts[0] : 'Unknown Artist';
}

// Fallback results when API fails or is not configured
function useFallbackResults(query: string): YouTubeTrack[] {
  // These are just mock tracks - in a real app we'd have better fallbacks
  const genres = ['pop', 'rock', 'hip hop', 'jazz', 'electronic'];
  const artists = ['The Weekend', 'Dua Lipa', 'Bad Bunny', 'Taylor Swift', 'Drake'];
  
  const mockTracks: YouTubeTrack[] = [];
  
  for (let i = 0; i < 10; i++) {
    const randomArtist = artists[Math.floor(Math.random() * artists.length)];
    const randomGenre = genres[Math.floor(Math.random() * genres.length)];
    
    mockTracks.push({
      id: `mock-${i}`,
      title: `${query} ${randomGenre} mix - Track ${i+1}`,
      artist: randomArtist,
      thumbnailUrl: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg', // Placeholder image
      videoId: 'dQw4w9WgXcQ' // Fallback to a known video
    });
  }
  
  return mockTracks;
} 