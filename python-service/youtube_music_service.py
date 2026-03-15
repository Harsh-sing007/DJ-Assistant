from ytmusicapi import YTMusic
import json
import os

class YouTubeMusicService:
    def __init__(self):
        # Initialize YTMusic with browser authentication
        self.ytmusic = YTMusic()
        
    def search_songs(self, query, limit=5):
        """Search for songs on YouTube Music"""
        try:
            results = self.ytmusic.search(query, filter="songs", limit=limit)
            return results
        except Exception as e:
            print(f"Error searching songs: {str(e)}")
            return []

    def get_song_details(self, video_id):
        """Get detailed information about a specific song"""
        try:
            song = self.ytmusic.get_song(video_id)
            return song
        except Exception as e:
            print(f"Error getting song details: {str(e)}")
            return None

    def get_lyrics(self, video_id):
        """Get lyrics for a specific song"""
        try:
            lyrics = self.ytmusic.get_lyrics(video_id)
            return lyrics
        except Exception as e:
            print(f"Error getting lyrics: {str(e)}")
            return None

# Example usage
if __name__ == "__main__":
    service = YouTubeMusicService()
    
    # Example: Search for songs
    results = service.search_songs("Oasis Wonderwall")
    print("Search Results:")
    for song in results:
        print(f"Title: {song['title']}")
        print(f"Artist: {song['artists'][0]['name']}")
        print(f"Video ID: {song['videoId']}")
        print("---") 