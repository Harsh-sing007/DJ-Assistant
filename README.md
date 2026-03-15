# AI DJ Assistant with YouTube Integration

An AI-powered music player that creates custom playlists and plays full tracks through YouTube, based on your mood or activity description.

## 🎵 Features

- **AI-Generated Playlists**: Describe any mood or activity, and the AI DJ will curate a perfect playlist
- **Full Track Playback**: Listen to full songs through YouTube's vast music library
- **Smart Mixing**: AI selects tracks that flow well together based on your input
- **Smooth Transitions**: Crossfade between tracks for seamless listening experience
- **User-Friendly Interface**: Clean, responsive design that works on desktop and mobile

## 📋 Prerequisites

- **YouTube API Key**: To search and play YouTube videos
- Node.js and npm/yarn installed

## 🚀 Getting Started

1. Clone this repository
2. Install dependencies:
   ```bash
   npm install
   # or
   yarn
   ```
3. Create a `.env.local` file in the project root with:
   ```
   YOUTUBE_API_KEY=your_youtube_key_here
   ```
4. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🔑 API Key Setup

### YouTube API Key
1. Create a project in the [Google Cloud Console](https://console.cloud.google.com/)
2. Enable the YouTube Data API v3
3. Create an API key in the Credentials section
4. Add it to your `.env.local` file

## 💡 Usage

1. Enter a mood or activity (e.g., "relaxing evening", "workout energy")
2. Click "Mix It!" to generate a playlist
3. Use the player controls to play, pause, skip tracks, etc.
4. Click on any track in the playlist to play it

## 🛠️ Technologies Used

- Next.js & React
- TypeScript
- Tailwind CSS
- YouTube IFrame API
- YouTube Data API

## 📝 License

MIT

## 📌 Note

This app is for educational and personal use only. Please respect YouTube's terms of service and copyright regulations when using this application.
