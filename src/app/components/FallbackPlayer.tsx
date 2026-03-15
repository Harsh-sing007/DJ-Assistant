'use client';

import { useEffect, useRef, useState } from 'react';

interface FallbackPlayerProps {
  audioUrl: string;
  isPlaying: boolean;
  onPlayPause: () => void;
  externalUrl?: string | null;
}

const FallbackPlayer = ({ audioUrl, isPlaying, onPlayPause, externalUrl }: FallbackPlayerProps) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    const handleCanPlay = () => {
      setIsLoaded(true);
      setError(false);
      setDuration(audioElement.duration || 30);
    };

    const handleError = () => {
      console.error('Error loading audio in fallback player');
      setError(true);
      setIsLoaded(false);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audioElement.currentTime);
      setProgress((audioElement.currentTime / (audioElement.duration || 30)) * 100);
    };

    const handleLoadedMetadata = () => {
      setDuration(audioElement.duration);
    };

    audioElement.addEventListener('canplay', handleCanPlay);
    audioElement.addEventListener('error', handleError);
    audioElement.addEventListener('timeupdate', handleTimeUpdate);
    audioElement.addEventListener('loadedmetadata', handleLoadedMetadata);

    // Clean up
    return () => {
      audioElement.removeEventListener('canplay', handleCanPlay);
      audioElement.removeEventListener('error', handleError);
      audioElement.removeEventListener('timeupdate', handleTimeUpdate);
      audioElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [audioUrl]);

  useEffect(() => {
    const audioElement = audioRef.current;
    if (!audioElement) return;

    if (isPlaying) {
      const playPromise = audioElement.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error('Playback failed:', error);
          onPlayPause(); // Toggle back to paused state
        });
      }
    } else {
      audioElement.pause();
    }
  }, [isPlaying, onPlayPause]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audioElement = audioRef.current;
    if (!audioElement || !isLoaded) return;

    const progressBar = e.currentTarget;
    const rect = progressBar.getBoundingClientRect();
    const clickPosition = (e.clientX - rect.left) / rect.width;
    const newTime = clickPosition * duration;
    
    audioElement.currentTime = newTime;
    setCurrentTime(newTime);
    setProgress(clickPosition * 100);
  };

  if (error) {
    return (
      <div className="w-full h-24 bg-gray-800/50 rounded-lg flex items-center justify-center flex-col p-4">
        <p className="text-sm text-gray-400 mb-3">Audio playback failed</p>
        {externalUrl && (
          <a 
            href={externalUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="px-3 py-1 bg-gray-700 rounded-full text-xs text-gray-300 hover:bg-gray-600"
          >
            Listen on Spotify
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="w-full rounded-lg overflow-hidden">
      <audio
        ref={audioRef}
        src={audioUrl}
        preload="auto"
        className="w-full"
      />
      
      {!isLoaded ? (
        <div className="w-full h-24 bg-gray-800/50 rounded-lg flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      ) : (
        <div className="w-full h-24 bg-gray-800/50 rounded-lg flex items-center justify-center">
          <div className="w-full max-w-md px-4 flex flex-col gap-2">
            <div 
              className="relative w-full h-6 bg-gray-700 rounded-full overflow-hidden cursor-pointer"
              onClick={handleSeek}
            >
              <div 
                className="absolute h-full bg-gradient-to-r from-purple-500 to-pink-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-gray-400">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
            <div className="flex items-center justify-center mt-1">
              <button
                onClick={onPlayPause}
                className="text-white text-xs bg-purple-600 hover:bg-purple-700 rounded-full px-3 py-1"
              >
                {isPlaying ? 'Pause' : 'Play'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to format time in MM:SS
function formatTime(seconds: number): string {
  if (isNaN(seconds)) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export default FallbackPlayer; 