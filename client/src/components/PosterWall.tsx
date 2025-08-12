import React from 'react';

interface PosterWallProps {
  variant?: 'hero' | 'section';
}

export const PosterWall: React.FC<PosterWallProps> = ({ variant = 'hero' }) => {
  if (variant === 'hero') {
    return (
      <div className="shape-grid" aria-hidden="true">
        {/* Blurred background layer */}
        <div className="blur-layer">
          <div className="poster-shape w-96 h-96 top-10 -left-20 bg-c1 opacity-40 shape-circle" />
          <div className="poster-shape w-64 h-64 top-40 right-10 bg-c2 opacity-45 shape-blob" />
          <div className="poster-shape w-80 h-80 bottom-20 left-1/4 bg-c3 opacity-35 shape-wedge" />
          <div className="poster-shape w-48 h-48 top-1/3 right-1/3 bg-c4 opacity-50 shape-circle" />
          <div className="poster-shape w-72 h-72 bottom-10 right-20 bg-c5 opacity-40 shape-blob" />
          <div className="poster-shape w-56 h-56 top-20 left-1/2 bg-c6 opacity-45" />
        </div>
        
        {/* Crisp foreground layer */}
        <div>
          <div className="poster-shape w-96 h-96 top-10 -left-20 bg-c1 opacity-80 shape-circle transform rotate-12" />
          <div className="poster-shape w-64 h-64 top-40 right-10 bg-c2 opacity-85 shape-blob transform -rotate-6" />
          <div className="poster-shape w-80 h-80 bottom-20 left-1/4 bg-c3 opacity-75 shape-wedge transform rotate-45" />
          <div className="poster-shape w-48 h-48 top-1/3 right-1/3 bg-c4 opacity-90 shape-circle transform rotate-180" />
          <div className="poster-shape w-72 h-72 bottom-10 right-20 bg-c5 opacity-80 shape-blob transform rotate-24" />
          <div className="poster-shape w-56 h-56 top-20 left-1/2 bg-c6 opacity-85 transform -rotate-12" />
          <div className="poster-shape w-40 h-40 bottom-1/3 left-10 bg-c7 opacity-75 shape-star" />
          <div className="poster-shape w-32 h-32 top-2/3 right-1/4 bg-c1 opacity-70 shape-circle transform rotate-90" />
          <div className="poster-shape w-24 h-24 top-1/4 left-3/4 bg-c2 opacity-80 transform rotate-45" />
          <div className="poster-shape w-60 h-60 center bg-c10 opacity-60 shape-blob blend-multiply" />
        </div>
        
        {/* Pale wash for text readability */}
        <div className="absolute inset-0 bg-c10 opacity-65" />
      </div>
    );
  }

  // Section variant with fewer shapes
  return (
    <div className="shape-grid" aria-hidden="true">
      <div className="blur-layer">
        <div className="poster-shape w-32 h-32 top-4 right-4 bg-c1 opacity-35 shape-circle" />
        <div className="poster-shape w-24 h-24 bottom-4 left-4 bg-c3 opacity-40 shape-blob" />
      </div>
      <div>
        <div className="poster-shape w-32 h-32 top-4 right-4 bg-c1 opacity-75 shape-circle transform rotate-12" />
        <div className="poster-shape w-24 h-24 bottom-4 left-4 bg-c3 opacity-80 shape-blob transform -rotate-6" />
        <div className="poster-shape w-16 h-16 top-1/2 right-8 bg-c2 opacity-70 transform rotate-45" />
      </div>
      <div className="absolute inset-0 bg-c10 opacity-50" />
    </div>
  );
};