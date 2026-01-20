
import { useState, useRef, useEffect, useCallback } from 'react';
import { generateSpeech } from '../services/geminiService';
import { Language } from '../types';

// Gemini TTS returns raw 16-bit PCM at 24kHz
const decodePCM = (buffer: ArrayBuffer, ctx: AudioContext): AudioBuffer => {
  const numChannels = 1;
  const sampleRate = 24000; 
  
  const int16Data = new Int16Array(buffer);
  const frameCount = int16Data.length;
  
  const audioBuffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  const channelData = audioBuffer.getChannelData(0);
  
  for (let i = 0; i < frameCount; i++) {
    // Normalize Int16 to Float32 [-1.0, 1.0]
    channelData[i] = int16Data[i] / 32768.0;
  }
  
  return audioBuffer;
};

export const useAudioPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  const stop = useCallback(() => {
    if (audioSourceRef.current) {
        try {
            audioSourceRef.current.stop();
        } catch (e) {
            // Ignore error if already stopped
        }
        audioSourceRef.current = null;
    }
    setIsPlaying(false);
    if ('mediaSession' in navigator) {
         navigator.mediaSession.playbackState = "paused";
    }
  }, []);

  const play = useCallback(async (text: string, title: string, subtitle: string, lang: Language) => {
    // If already playing, stop first
    if (isPlaying) {
        stop();
        return;
    }

    setIsLoading(true);
    try {
        // Initialize AudioContext on user interaction
        if (!audioContextRef.current) {
            const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
            audioContextRef.current = new AudioContextClass();
        }
        const ctx = audioContextRef.current;
        
        // Resume if suspended (browser autoplay policy)
        if (ctx.state === 'suspended') {
            await ctx.resume();
        }

        const audioBufferRaw = await generateSpeech(text, lang);
        
        // Manual PCM Decoding instead of decodeAudioData
        const audioBuffer = decodePCM(audioBufferRaw, ctx);
        
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        
        source.onended = () => {
            setIsPlaying(false);
            if ('mediaSession' in navigator) {
                 navigator.mediaSession.playbackState = "none";
            }
        };
        
        source.start(0);
        audioSourceRef.current = source;
        setIsPlaying(true);

        // Media Session API
        if ('mediaSession' in navigator) {
            navigator.mediaSession.metadata = new MediaMetadata({
                title: title,
                artist: "BiblioHistory",
                album: subtitle,
                artwork: [
                    { src: "https://cdn-icons-png.flaticon.com/512/2680/2680908.png", sizes: "512x512", type: "image/png" }
                ]
            });
            navigator.mediaSession.playbackState = "playing";
            navigator.mediaSession.setActionHandler('pause', stop);
            navigator.mediaSession.setActionHandler('stop', stop);
        }

    } catch (e) {
        console.error("Playback failed", e);
        throw e;
    } finally {
        setIsLoading(false);
    }
  }, [isPlaying, stop]);

  // Cleanup on unmount
  useEffect(() => {
      return () => {
          stop();
          if (audioContextRef.current) {
              audioContextRef.current.close();
          }
      }
  }, [stop]);

  return { isPlaying, isLoading, play, stop };
};
