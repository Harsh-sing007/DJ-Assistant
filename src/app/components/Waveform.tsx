'use client';

import { useEffect, useRef, useState } from 'react';
import WaveSurfer from 'wavesurfer.js';
import FallbackPlayer from './FallbackPlayer';

interface WaveformProps {
  audioUrl?: string | null;
  isPlaying: boolean;
  onPlayPause: () => void;
  externalUrl?: string | null;
}

const Waveform = ({ audioUrl, isPlaying, onPlayPause, externalUrl }: WaveformProps) => {
  const waveformRef = useRef<HTMLDivElement>(null);
  const wavesurfer = useRef<WaveSurfer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [usingDemo, setUsingDemo] = useState(false);
  const [useFallbackPlayer, setUseFallbackPlayer] = useState(false);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  // Function to safely clean up wavesurfer instance
  const destroyWavesurfer = () => {
    if (wavesurfer.current) {
      wavesurfer.current.destroy();
      wavesurfer.current = null;
    }
  };

  // Function to create a new wavesurfer instance
  const createWavesurfer = () => {
    if (!waveformRef.current) return;
    
    // Clean up any existing instance
    destroyWavesurfer();
    
    // Create new instance
    try {
      wavesurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: '#8b5cf6',
        progressColor: '#ec4899',
        cursorColor: '#ffffff',
        barWidth: 2,
        barRadius: 3,
        cursorWidth: 1,
        height: 100,
        barGap: 3,
        autoCenter: true,
        normalize: true,
      });
      
      // Set up event listeners
      wavesurfer.current.on('ready', () => {
        setLoading(false);
        setError(false);
        if (isPlaying) {
          wavesurfer.current?.play();
        }
      });
      
      wavesurfer.current.on('error', (err) => {
        console.error('Wavesurfer error:', err);
        setLoading(false);
        setError(true);
        setUseFallbackPlayer(true);
      });
      
      return wavesurfer.current;
    } catch (err) {
      console.error('Failed to create WaveSurfer instance:', err);
      setUseFallbackPlayer(true);
      setLoading(false);
      setError(true);
      return null;
    }
  };

  // Load audio URL
  useEffect(() => {
    setLoading(true);
    setError(false);
    setUsingDemo(false);
    setUseFallbackPlayer(false);
    
    if (!audioUrl) {
      setLoading(false);
      setError(true);
      return;
    }
    
    setFallbackUrl(audioUrl);
    
    // Try using WaveSurfer first
    try {
      const instance = createWavesurfer();
      
      if (instance) {
        try {
          instance.load(audioUrl);
        } catch (err) {
          console.error('Failed to load audio:', err);
          setError(true);
          setLoading(false);
          setUseFallbackPlayer(true);
        }
      }
    } catch (err) {
      console.error('Failed to initialize WaveSurfer:', err);
      setUseFallbackPlayer(true);
      setLoading(false);
      setError(true);
    }
    
    return destroyWavesurfer;
  }, [audioUrl]);

  // Handle play/pause
  useEffect(() => {
    if (!wavesurfer.current || error || useFallbackPlayer) return;
    
    if (isPlaying) {
      wavesurfer.current.play();
    } else {
      wavesurfer.current.pause();
    }
  }, [isPlaying, error, useFallbackPlayer]);

  // Load demo track
  const handlePlayDemo = () => {
    setLoading(true);
    setError(false);
    setUsingDemo(true);
    setUseFallbackPlayer(false);
    setFallbackUrl('/demo-track.mp3');
    
    try {
      const instance = createWavesurfer();
      
      if (instance) {
        try {
          // Make sure to use the correct path to the demo track
          instance.load('/demo-track.mp3');
        } catch (err) {
          console.error('Failed to load demo audio:', err);
          setError(true);
          setLoading(false);
          setUseFallbackPlayer(true);
        }
      }
    } catch (err) {
      console.error('Failed to initialize WaveSurfer for demo:', err);
      setUseFallbackPlayer(true);
      setLoading(false);
    }
  };

  // If we're using the fallback player
  if (useFallbackPlayer && fallbackUrl) {
    return (
      <FallbackPlayer 
        audioUrl={fallbackUrl}
        isPlaying={isPlaying}
        onPlayPause={onPlayPause}
        externalUrl={externalUrl}
      />
    );
  }

  // If error or no audio URL
  if ((error || !audioUrl) && !usingDemo && !useFallbackPlayer) {
    return (
      <div className="w-full h-24 bg-gray-800/50 rounded-lg flex items-center justify-center flex-col p-4">
        <p className="text-sm text-gray-400 mb-3">Preview not available for this track</p>
        <div className="flex gap-2">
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
          <button
            onClick={handlePlayDemo}
            className="px-3 py-1 bg-purple-700 rounded-full text-xs text-gray-300 hover:bg-purple-600"
          >
            Play Demo
          </button>
          <button
            onClick={() => {
              setUseFallbackPlayer(true);
              setFallbackUrl('/demo-track.mp3');
            }}
            className="px-3 py-1 bg-green-700 rounded-full text-xs text-gray-300 hover:bg-green-600"
          >
            Simple Player
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <div ref={waveformRef} className="w-full rounded-lg overflow-hidden" />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800/50 rounded-lg">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-purple-500"></div>
        </div>
      )}
      {usingDemo && (
        <div className="absolute top-0 right-0 m-2">
          <span className="bg-purple-700/80 text-white px-2 py-0.5 rounded-sm text-xs">
            Demo Track
          </span>
        </div>
      )}
    </div>
  );
};

export default Waveform; 