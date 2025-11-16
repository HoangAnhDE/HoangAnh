
import { useState, useCallback } from 'react';
import { generateSpeech } from '../services/geminiService';

const decode = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}


export const useTextToSpeech = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioContext, setAudioContext] = useState<AudioContext | null>(null);

  const getAudioContext = () => {
      let ctx = audioContext;
      if (!ctx) {
          ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
          setAudioContext(ctx);
      }
      return ctx;
  }
  
  const speak = useCallback(async (text: string) => {
    if (isPlaying) return;

    setIsPlaying(true);
    try {
      const base64Audio = await generateSpeech(text);
      if (base64Audio) {
        const ctx = getAudioContext();
        const decodedBytes = decode(base64Audio);
        const audioBuffer = await decodeAudioData(decodedBytes, ctx, 24000, 1);
        
        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(ctx.destination);
        source.start();
        source.onended = () => {
          setIsPlaying(false);
        };
      } else {
         setIsPlaying(false);
      }
    } catch (error) {
      console.error('Error in text-to-speech playback:', error);
      setIsPlaying(false);
    }
  }, [isPlaying, audioContext]);

  return { speak, isPlaying };
};
