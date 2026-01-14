
import React, { useRef, useEffect, memo } from 'react';

// Use a shared AudioContext
const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
const audioBufferCache = new Map<string, AudioBuffer>();

const getAudioBuffer = async (audioUrl: string): Promise<AudioBuffer> => {
    if (audioBufferCache.has(audioUrl)) {
        return audioBufferCache.get(audioUrl)!;
    }
    try {
        const response = await fetch(audioUrl);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);
        audioBufferCache.set(audioUrl, audioBuffer);
        return audioBuffer;
    } catch (error) {
        console.error("Failed to fetch or decode audio:", error);
        // Clear from cache if decoding fails
        if (audioBufferCache.has(audioUrl)) {
            audioBufferCache.delete(audioUrl);
        }
        throw error;
    }
};

const drawWaveform = (
  canvas: HTMLCanvasElement,
  buffer: AudioBuffer,
  color: string
) => {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = canvas.width;
  const height = canvas.height;
  const channelData = buffer.getChannelData(0); // Use the first channel
  const samples = channelData.length;
  
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = color;

  const step = Math.ceil(samples / width);
  const amp = height / 2;
  
  for (let i = 0; i < width; i++) {
    let min = 1.0;
    let max = -1.0;

    for (let j = 0; j < step; j++) {
      const datum = channelData[i * step + j];
      if (datum < min) min = datum;
      if (datum > max) max = datum;
    }

    const barHeight = Math.max(1, (max - min) * amp);
    ctx.fillRect(i, (height - barHeight) / 2, 1, barHeight);
  }
};

interface AudioWaveformProps {
    audioUrl: string;
}

export const AudioWaveform: React.FC<AudioWaveformProps> = memo(({ audioUrl }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !audioUrl) return;

        let isCancelled = false;
        
        const parent = canvas.parentElement;
        if(!parent) return;

        // Match canvas resolution to its display size
        const dpr = window.devicePixelRatio || 1;
        const rect = parent.getBoundingClientRect();
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;
        ctx.scale(dpr, dpr);
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;


        getAudioBuffer(audioUrl)
            .then(audioBuffer => {
                if (!isCancelled) {
                    drawWaveform(canvas, audioBuffer, 'rgba(74, 222, 128, 0.7)');
                }
            })
            .catch(error => {
                console.error('Error processing waveform for', audioUrl, error);
            });

        return () => {
            isCancelled = true;
        };
    }, [audioUrl]);

    return <canvas ref={canvasRef} className="w-full h-full" />;
});
