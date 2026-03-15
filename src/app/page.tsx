'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { PlayIcon, PauseIcon, ForwardIcon, BackwardIcon, BugAntIcon, InformationCircleIcon } from '@heroicons/react/24/solid';
import YouTubePlayer from './components/YouTubePlayer';
import Chatbot from './components/Chatbot';

interface Track {
  id: string;
  name: string;
  artist: string;
  album: string;
  image_url: string;
  videoId: string;
}

interface PlaylistResponse {
  tracks: Track[];
  description: string;
  usedFallback: boolean;
  alternativeSearch?: boolean;
  error?: string;
}

interface EnvStatus {
  openrouter: {
    exists: boolean;
    masked: string | null;
  };
  youtube: {
    apiKey: {
      exists: boolean;
      masked: string | null;
    };
  };
  nodeEnv: string;
}

// Predefined moods with emoji and descriptions
const moodOptions = [
  { name: "relaxing", emoji: "😌", description: "Calm, peaceful tracks for unwinding" },
  { name: "energetic", emoji: "⚡", description: "High-energy beats to get moving" },
  { name: "study", emoji: "📚", description: "Focus-enhancing instrumental tracks" },
  { name: "workout", emoji: "💪", description: "Motivating rhythm for exercise" },
  { name: "party", emoji: "🎉", description: "Upbeat dance tracks for celebrations" },
  { name: "focus", emoji: "🧠", description: "Concentration-boosting ambient sounds" },
  { name: "happy", emoji: "😊", description: "Uplifting melodies to brighten your day" },
  { name: "road trip", emoji: "🚗", description: "Driving beats for the open road" }
];

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentMood, setCurrentMood] = useState('');
  const [tracks, setTracks] = useState<Track[]>([]);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [nextTrack, setNextTrack] = useState<Track | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showApiKeyNotice, setShowApiKeyNotice] = useState(false);
  const [showDebug, setShowDebug] = useState(false);
  const [envStatus, setEnvStatus] = useState<EnvStatus | null>(null);
  const [isCheckingEnv, setIsCheckingEnv] = useState(false);
  const [usedFallback, setUsedFallback] = useState(false);
  const [playlistDescription, setPlaylistDescription] = useState<string | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Fun facts about DJ-ing for loading screen
  const djFacts = [
    "DJs used to manually match beats using their ears before technology helped!",
    "The term 'DJ' was first used in 1935 for radio announcers who played recorded music.",
    "The crossfader, an essential DJ tool, was invented in the 1970s.",
    "Some DJs can beat match tracks in less than 10 seconds!",
    "The first DJ mixer was created in the 1960s for disco clubs.",
    "A skilled DJ may plan their sets but often improvises based on the crowd's energy.",
    "The technique of 'scratching' was accidentally discovered in the 1970s.",
    "Some professional DJs prepare for days before a major set.",
    "DJs often use hand signals to communicate with other club staff."
  ];

  const [currentFact, setCurrentFact] = useState('');

  // Set a random DJ fact when loading starts
  useEffect(() => {
    if (isLoading) {
      setCurrentFact(djFacts[Math.floor(Math.random() * djFacts.length)]);
    }
  }, [isLoading]);

  const handleMoodSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setUsedFallback(false);
    setPlaylistDescription(null);
    setTracks([]);
    setCurrentTrack(null);

    try {
      const response = await fetch('/api/generate-playlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mood: currentMood }),
      });

      const data: PlaylistResponse = await response.json();

      if (!response.ok) {
        const errorMessage = data.error || 'Failed to generate playlist';

        if (errorMessage.includes('Query exceeds maximum length')) {
          throw new Error('Your mood description is too long. Try a shorter phrase or a single word.');
        } else {
          throw new Error(errorMessage);
        }
      }

      setTracks(data.tracks);
      if (data.tracks.length > 0) {
        setCurrentTrack(data.tracks[0]);
        setCurrentTrackIndex(0);
      }
      setShowApiKeyNotice(false);

      // We still set these but don't display them in the UI
      setUsedFallback(data.usedFallback || false);
      setPlaylistDescription(data.description || null);
    } catch (err) {
      setError(`${err instanceof Error ? err.message : 'Failed to generate playlist. Please check the console for details.'}`);
      console.error('Error generating playlist:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const checkEnvironment = async () => {
    setIsCheckingEnv(true);
    try {
      const response = await fetch('/api/check-env');
      const data = await response.json();
      setEnvStatus(data);
    } catch (err) {
      console.error('Failed to check environment:', err);
    } finally {
      setIsCheckingEnv(false);
    }
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleTrackEnd = () => {
    if (tracks.length > 0) {
      setIsTransitioning(true);
      const nextIndex = (currentTrackIndex + 1) % tracks.length;
      const nextTrack = tracks[nextIndex];
      setNextTrack(nextTrack);

      // Start playing next track before current one ends
      setTimeout(() => {
        setCurrentTrack(nextTrack);
        setCurrentTrackIndex(nextIndex);
        setIsTransitioning(false);
      }, 2000); // Start transition 2 seconds before end
    }
  };

  const handleNextTrack = () => {
    if (tracks.length > 0) {
      setIsTransitioning(true);
      const nextIndex = (currentTrackIndex + 1) % tracks.length;
      const nextTrack = tracks[nextIndex];
      setNextTrack(nextTrack);

      setTimeout(() => {
        setCurrentTrack(nextTrack);
        setCurrentTrackIndex(nextIndex);
        setIsTransitioning(false);
      }, 2000);
    }
  };

  const handlePreviousTrack = () => {
    if (tracks.length > 0) {
      setIsTransitioning(true);
      const prevIndex = (currentTrackIndex - 1 + tracks.length) % tracks.length;
      const prevTrack = tracks[prevIndex];
      setNextTrack(prevTrack);

      setTimeout(() => {
        setCurrentTrack(prevTrack);
        setCurrentTrackIndex(prevIndex);
        setIsTransitioning(false);
      }, 2000);
    }
  };

  const handleSuggestionClick = (suggestedMood: string) => {
    setCurrentMood(suggestedMood);
    setIsLoading(true);
    setError(null);
    setUsedFallback(false);
    setPlaylistDescription(null);
    setTracks([]);
    setCurrentTrack(null);

    fetch('/api/generate-playlist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ mood: suggestedMood }),
    })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Failed to generate playlist');
        }
        return data;
      })
      .then(data => {
        setTracks(data.tracks);
        if (data.tracks.length > 0) {
          setCurrentTrack(data.tracks[0]);
          setCurrentTrackIndex(0);
        }
        setShowApiKeyNotice(false);
        setUsedFallback(data.usedFallback || false);
        setPlaylistDescription(data.description || null);
      })
      .catch(err => {
        setError(`${err instanceof Error ? err.message : 'Failed to generate playlist. Please check the console for details.'}`);
        console.error('Error generating playlist:', err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const findMoodEmoji = (mood: string) => {
    const moodOption = moodOptions.find(option =>
      option.name.toLowerCase() === mood.toLowerCase() ||
      mood.toLowerCase().includes(option.name.toLowerCase())
    );
    return moodOption?.emoji || "🎵";
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 to-black text-white p-4">
      <div className="max-w-7xl mx-auto">
        <div className="absolute top-4 left-4">
          <Image
            src="/logo.png"
            alt="AI DJ Assistant Logo"
            width={120}
            height={120}
            className="rounded-full"
          />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-purple-400 to-pink-600 text-transparent bg-clip-text">
            AI DJ Assistant
          </h1>
          <p className="text-xl text-gray-300 mb-12">
            Your personal AI DJ that creates custom playlists and mixes tracks seamlessly
          </p>
        </motion.div>

        {showDebug && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-gray-800 text-gray-200 rounded-lg text-xs font-mono">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-sm">AI DJ Settings</h3>
              <button
                onClick={() => setShowApiKeyNotice(!showApiKeyNotice)}
                className="px-2 py-1 bg-gray-700 rounded text-xs hover:bg-gray-600"
              >
                {showApiKeyNotice ? 'Hide API Setup' : 'Show API Setup'}
              </button>
            </div>

            <div className="mb-4 border-b border-gray-700 pb-4">
              <p className="mb-2">AI Status:
                {usedFallback ?
                  <span className="text-yellow-400 ml-2">Using fallback mode (no AI)</span> :
                  <span className="text-green-400 ml-2">AI-powered mixing active</span>
                }
              </p>
            </div>

            <div className="flex justify-between items-center mb-2">
              <h3 className="font-semibold text-sm">Environment Variables</h3>
              <button
                onClick={checkEnvironment}
                disabled={isCheckingEnv}
                className="px-2 py-1 bg-gray-700 rounded text-xs hover:bg-gray-600"
              >
                {isCheckingEnv ? 'Checking...' : 'Check Now'}
              </button>
            </div>

            {envStatus ? (
              <div className="space-y-2">
                <div>
                  <p>OpenRouter API Key: {envStatus.openrouter.exists ?
                    <span className="text-green-400">Found ({envStatus.openrouter.masked})</span> :
                    <span className="text-red-400">Not found</span>}
                  </p>
                </div>
                <div>
                  <p>YouTube API Key: {envStatus.youtube.apiKey.exists ?
                    <span className="text-green-400">Found ({envStatus.youtube.apiKey.masked})</span> :
                    <span className="text-red-400">Not found</span>}
                  </p>
                </div>
                <div>
                  <p>Node Environment: <span className="text-blue-400">{envStatus.nodeEnv}</span></p>
                </div>
              </div>
            ) : (
              <p>Click "Check Now" to verify environment variables.</p>
            )}
          </div>
        )}

        {showApiKeyNotice && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-blue-500/20 text-blue-200 rounded-lg">
            <h3 className="font-medium mb-2">Enable AI-powered DJ mixing</h3>
            <p className="text-sm mb-3">
              For the full AI DJ experience with intelligent playlist generation:
            </p>
            <ol className="list-decimal pl-5 text-sm space-y-2 mb-4">
              <li>Get an API key from <a href="https://openrouter.ai" target="_blank" rel="noopener noreferrer" className="underline">OpenRouter</a></li>
              <li>Get a YouTube API key from <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer" className="underline">Google Cloud Console</a> (enable YouTube Data API v3)</li>
              <li>Create a file named <code className="bg-blue-900/30 px-1 py-0.5 rounded">.env.local</code> in the project root</li>
              <li>Add these lines:
                <pre className="bg-blue-900/30 px-3 py-2 rounded mt-1 overflow-x-auto">
                  OPENROUTER_API_KEY=your_openrouter_key_here
                  YOUTUBE_API_KEY=your_youtube_key_here
                </pre>
              </li>
              <li>Restart the application</li>
            </ol>
            <p className="text-xs italic">Without API keys, the app still works using basic genre-based playlist generation with limited variety.</p>
          </div>
        )}

        <div className="max-w-2xl mx-auto bg-gray-800/50 p-8 rounded-2xl backdrop-blur-lg">
          <form onSubmit={handleMoodSubmit} className="mb-8">
            <div className="flex gap-4">
              <input
                type="text"
                value={currentMood}
                onChange={(e) => setCurrentMood(e.target.value)}
                placeholder="Enter mood or activity (e.g., 'chill evening', 'workout')"
                className="flex-1 px-4 py-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isLoading ? 'Mixing...' : 'Mix It!'}
              </button>
            </div>

            <div className="mt-4">
              <p className="text-sm text-gray-400 mb-2">Choose a vibe:</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {moodOptions.map(mood => (
                  <button
                    key={mood.name}
                    type="button"
                    onClick={() => handleSuggestionClick(mood.name)}
                    className="p-3 bg-gray-700 rounded-lg text-sm text-gray-300 hover:bg-gray-600 transition-colors flex flex-col items-center"
                  >
                    <span className="text-xl mb-1">{mood.emoji}</span>
                    <span className="font-medium capitalize">{mood.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </form>

          {error && (
            <div className="mb-8 p-4 bg-red-500/20 text-red-300 rounded-lg">
              <p className="mb-2">{error}</p>

              {error.includes('No playable tracks') && (
                <div className="mt-3">
                  <p className="text-sm mb-2">Try one of these popular moods instead:</p>
                  <div className="flex flex-wrap gap-2">
                    {["happy", "chill", "energetic", "focus", "workout"].map(suggestedMood => (
                      <button
                        key={suggestedMood}
                        type="button"
                        onClick={() => handleSuggestionClick(suggestedMood)}
                        className="px-3 py-1 bg-red-900/30 rounded-full text-sm text-red-200 hover:bg-red-800/30"
                      >
                        {suggestedMood}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isLoading && (
            <div className="mb-8 p-8 bg-gray-800/70 rounded-lg flex flex-col items-center justify-center min-h-[200px]">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500 mb-4"></div>
              <p className="text-gray-300 text-center mb-2">Your DJ is mixing the perfect playlist...</p>
              <p className="text-gray-400 text-sm text-center italic">"{currentFact}"</p>
            </div>
          )}

          {currentTrack && !isLoading && (
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <img
                  src={currentTrack.image_url}
                  alt={currentTrack.album}
                  className="w-16 h-16 rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold">{currentTrack.name}</h3>
                  <p className="text-gray-400">{currentTrack.artist}</p>
                </div>
                <div className="text-sm text-gray-400">
                  Track {currentTrackIndex + 1} of {tracks.length}
                </div>
              </div>

              {playlistDescription && !usedFallback && (
                <div className="mb-4 p-3 bg-purple-500/10 text-gray-300 rounded-lg text-sm italic">
                  <div className="flex items-start gap-2">
                    <span className="text-lg mt-0.5">💭</span>
                    <p className="font-light">"{playlistDescription.split('.')[0]}."</p>
                  </div>
                </div>
              )}

              <div className="relative">
                <YouTubePlayer
                  videoId={currentTrack.videoId}
                  isPlaying={isPlaying}
                  onPlayPause={handlePlayPause}
                  onTrackEnd={handleTrackEnd}
                  crossfadeDuration={3}
                />
                {nextTrack && isTransitioning && (
                  <div className="absolute inset-0">
                    <YouTubePlayer
                      videoId={nextTrack.videoId}
                      isPlaying={isPlaying}
                      onPlayPause={handlePlayPause}
                      crossfadeDuration={3}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {tracks.length > 0 && !isLoading && (
            <div className="flex justify-center items-center gap-6">
              <button
                onClick={handlePreviousTrack}
                disabled={tracks.length <= 1}
                className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                <BackwardIcon className="w-8 h-8 text-white" />
              </button>
              <button
                onClick={handlePlayPause}
                disabled={!currentTrack}
                className="p-4 rounded-full bg-purple-500 hover:bg-purple-600 transition-colors disabled:opacity-50"
              >
                {isPlaying ? (
                  <PauseIcon className="w-8 h-8 text-white" />
                ) : (
                  <PlayIcon className="w-8 h-8 text-white" />
                )}
              </button>
              <button
                onClick={handleNextTrack}
                disabled={tracks.length <= 1}
                className="p-4 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors disabled:opacity-50"
              >
                <ForwardIcon className="w-8 h-8 text-white" />
              </button>
            </div>
          )}
        </div>

        {tracks.length > 0 && !isLoading && (
          <div className="mt-12">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold">Your Playlist</h2>
              {playlistDescription && (
                <div className="text-right">
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-800/70 rounded-full">
                    <span className="text-lg">{findMoodEmoji(currentMood)}</span>
                    <span className="text-gray-300 capitalize">{currentMood}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tracks.map((track, index) => (
                <div
                  key={track.id}
                  className={`p-4 bg-gray-800/50 rounded-xl backdrop-blur-lg hover:bg-gray-700/50 transition-colors cursor-pointer ${index === currentTrackIndex ? 'ring-2 ring-purple-500' : ''}`}
                  onClick={() => {
                    setCurrentTrack(track);
                    setCurrentTrackIndex(index);
                    setIsPlaying(true);
                  }}
                >
                  <img
                    src={track.image_url}
                    alt={track.album}
                    className="w-full h-32 object-cover rounded-lg mb-3"
                  />
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold">{track.name}</h3>
                      <p className="text-gray-400 text-sm">{track.artist}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12">

          <Chatbot />
        </div>
      </div>
    </main>
  );
}
