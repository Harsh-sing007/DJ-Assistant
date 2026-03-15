'use client';

import { useEffect, useRef, useState } from 'react';
import YouTube from 'react-youtube';

interface YouTubePlayerProps {
  videoId: string;
  isPlaying: boolean;
  onPlayPause: () => void;
  onTrackEnd?: () => void;
  crossfadeDuration?: number; // Duration of crossfade in seconds
}

// Load YouTube IFrame API
const loadYouTubeAPI = () => {
  return new Promise<void>((resolve) => {
    if (window.YT) {
      resolve();
      return;
    }

    // Create script tag
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';

    // Set up callback
    window.onYouTubeIframeAPIReady = () => {
      resolve();
    };

    // Add script to document
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
  });
};

// Declare YouTube player types for TypeScript
declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

const YouTubePlayer = ({
  videoId,
  isPlaying,
  onPlayPause,
  onTrackEnd,
  crossfadeDuration = 3 // Default 3 second crossfade
}: YouTubePlayerProps) => {
  const playerRef = useRef<any>(null);
  const [isFading, setIsFading] = useState(false);
  const [volume, setVolume] = useState(100);
  const fadeInterval = useRef<NodeJS.Timeout | undefined>(undefined);

  const opts = {
    height: '0',
    width: '0',
    playerVars: {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      enablejsapi: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
    },
  };

  const handleReady = (event: any) => {
    playerRef.current = event.target;
    event.target.setVolume(volume);
    if (isPlaying) {
      event.target.playVideo();
    }
  };

  const handleStateChange = (event: any) => {
    if (event.data === YouTube.PlayerState.ENDED) {
      if (onTrackEnd) {
        onTrackEnd();
      }
    }
  };

  // Handle crossfading
  useEffect(() => {
    if (playerRef.current) {
      if (isPlaying) {
        // Start playing and fade in
        playerRef.current.playVideo();
        setIsFading(true);
        let currentVolume = 0;
        setVolume(currentVolume);
        playerRef.current.setVolume(currentVolume);

        fadeInterval.current = setInterval(() => {
          currentVolume += 1;
          if (currentVolume >= 100) {
            currentVolume = 100;
            setIsFading(false);
            if (fadeInterval.current) {
              clearInterval(fadeInterval.current);
            }
          }
          setVolume(currentVolume);
          playerRef.current.setVolume(currentVolume);
        }, (crossfadeDuration * 1000) / 100);
      } else {
        // Fade out
        setIsFading(true);
        let currentVolume = volume;

        fadeInterval.current = setInterval(() => {
          currentVolume -= 1;
          if (currentVolume <= 0) {
            currentVolume = 0;
            playerRef.current.pauseVideo();
            setIsFading(false);
            if (fadeInterval.current) {
              clearInterval(fadeInterval.current);
            }
          }
          setVolume(currentVolume);
          playerRef.current.setVolume(currentVolume);
        }, (crossfadeDuration * 1000) / 100);
      }
    }

    return () => {
      if (fadeInterval.current) {
        clearInterval(fadeInterval.current);
      }
    };
  }, [isPlaying, crossfadeDuration]);

  return (
    <div className="w-full">
      <YouTube
        videoId={videoId}
        opts={opts}
        onReady={handleReady}
        onStateChange={handleStateChange}
        className="hidden"
      />
    </div>
  );
};

export default YouTubePlayer; 