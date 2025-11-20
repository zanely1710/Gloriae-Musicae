"use client";

import { cn } from '@/lib/utils';
import React, { useState, useEffect } from 'react';

// Generates a CSS box-shadow value for a layer of stars
const generateStars = (count: number, size: string, color: string) => {
  let boxShadow = '';
  for (let i = 0; i < count; i++) {
    boxShadow += `${Math.random() * 2000}px ${Math.random() * 2000}px 0 ${size} ${color}${
      i < count - 1 ? ',' : ''
    }`;
  }
  return boxShadow;
};

// CSS properties for each star layer, typed for safety
interface StarLayerStyle extends React.CSSProperties {
  '--star-size': string;
  '--star-color': string;
  '--animation-duration': string;
  '--box-shadow': string;
}

const StarfieldBackground = React.memo(({ className }: { className?: string }) => {
  const [layers, setLayers] = useState<StarLayerStyle[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // This effect runs only on the client, after hydration
    setIsClient(true);
    setLayers([
      {
        '--star-size': '0px',
        '--star-color': 'hsl(var(--primary) / 0.4)',
        '--animation-duration': '150s',
        '--box-shadow': generateStars(700, '0px', 'hsl(var(--primary) / 0.4)'),
      },
      {
        '--star-size': '1px',
        '--star-color': 'hsl(var(--primary) / 0.6)',
        '--animation-duration': '100s',
        '--box-shadow': generateStars(200, '1px', 'hsl(var(--primary) / 0.6)'),
      },
      {
        '--star-size': '2px',
        '--star-color': 'hsl(var(--foreground))',
        '--animation-duration': '50s',
        '--box-shadow': generateStars(50, '2px', 'hsl(var(--foreground))'),
      },
    ]);
  }, []); // Empty dependency array ensures this runs only once on mount

  return (
    <div className={cn('fixed inset-0 -z-10 overflow-hidden bg-background transition-opacity duration-500', isClient ? 'opacity-100' : 'opacity-0', className)}>
      {layers.map((layerStyle, i) => (
        <div
          key={`stars-${i}`}
          className="absolute inset-0 size-full animate-twinkle"
          style={layerStyle}
        >
          <div
            className="h-[2000px] w-full animate-[move-stars_linear_infinite]"
            style={{
              animationDuration: layerStyle['--animation-duration'],
              background: `radial-gradient(ellipse at center, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0) 100%)`,
              boxShadow: layerStyle['--box-shadow'],
            }}
          />
        </div>
      ))}
    </div>
  );
});

StarfieldBackground.displayName = 'StarfieldBackground';

export default StarfieldBackground;
