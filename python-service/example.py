from youtube_music_service import YouTubeMusicService

def main():
    # Initialize the service
    service = YouTubeMusicService()
    
    # Example 1: Search for songs
    print("\n=== Searching for songs ===")
    search_query = "Coldplay Yellow"
    results = service.search_songs(search_query, limit=3)
    
    print(f"Search results for '{search_query}':")
    for song in results:
        print(f"\nTitle: {song['title']}")
        print(f"Artist: {song['artists'][0]['name']}")
        print(f"Video ID: {song['videoId']}")
        
        # Example 2: Get song details
        print("\nGetting song details...")
        song_details = service.get_song_details(song['videoId'])
        if song_details:
            print(f"Duration: {song_details.get('duration', 'N/A')}")
            print(f"Album: {song_details.get('album', {}).get('name', 'N/A')}")
            
            # Example 3: Get lyrics
            print("\nGetting lyrics...")
            lyrics = service.get_lyrics(song['videoId'])
            if lyrics:
                print("Lyrics found!")
                # Print first few lines of lyrics
                if isinstance(lyrics, dict) and 'lyrics' in lyrics:
                    print("\nFirst few lines of lyrics:")
                    print('\n'.join(lyrics['lyrics'].split('\n')[:5]))
            else:
                print("No lyrics available")
        
        print("\n" + "="*50)

if __name__ == "__main__":
    main() 