import React from 'react';

interface ModernBackgroundProps {
  variant?: 'hero' | 'section';
}

export const PosterWall: React.FC<ModernBackgroundProps> = ({ variant = 'hero' }) => {
  if (variant === 'hero') {
    return (
      <div className="absolute inset-0 -z-10 overflow-hidden noise-texture" aria-hidden="true">
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.02]" 
             style={{
               backgroundImage: `
                 linear-gradient(var(--black) 1px, transparent 1px),
                 linear-gradient(90deg, var(--black) 1px, transparent 1px)
               `,
               backgroundSize: '40px 40px'
             }} 
        />
        
        {/* Geometric accent blocks */}
        <div className="absolute top-20 left-10 w-32 h-8 bg-electric-blue opacity-80"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-hot-pink opacity-70 rotate-45"></div>
        <div className="absolute bottom-32 left-1/4 w-40 h-6 bg-neon-green opacity-90"></div>
        <div className="absolute top-1/3 right-1/3 w-16 h-16 bg-cyber-yellow opacity-60"></div>
        <div className="absolute bottom-20 right-10 w-28 h-12 bg-deep-purple opacity-75"></div>
        
        {/* Dynamic accent bars */}
        <div className="absolute top-0 left-0 w-full accent-bar"></div>
        <div className="absolute bottom-0 left-0 w-full accent-bar transform rotate-180"></div>
      </div>
    );
  }

  // Minimal section variant
  return (
    <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute top-4 right-4 w-16 h-2 bg-electric-blue opacity-60"></div>
      <div className="absolute bottom-4 left-4 w-12 h-12 bg-hot-pink opacity-40 rotate-12"></div>
    </div>
  );
};