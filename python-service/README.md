# YouTube Music Service

This service provides an interface to interact with YouTube Music using the `ytmusicapi` library.

## Setup

1. Create a virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the service:
```bash
python youtube_music_service.py
```

## Features

- Search for songs
- Get detailed song information
- Get song lyrics

## Usage Example

```python
from youtube_music_service import YouTubeMusicService

# Initialize the service
service = YouTubeMusicService()

# Search for songs
results = service.search_songs("Oasis Wonderwall", limit=5)

# Get song details
song_details = service.get_song_details(video_id)

# Get lyrics
lyrics = service.get_lyrics(video_id)
```

## Note

This service uses browser authentication by default. Make sure you're logged into YouTube Music in your browser when using this service. 