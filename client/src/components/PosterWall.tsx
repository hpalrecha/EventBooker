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
          <div className="poster-shape w-96 h-96 top-10 -left-20 bg-red-500 opacity-40 shape-circle animate-float" />
          <div className="poster-shape w-64 h-64 top-40 right-10 bg-orange-500 opacity-45 shape-blob animate-bounce-slow" />
          <div className="poster-shape w-80 h-80 bottom-20 left-1/4 bg-yellow-400 opacity-35 shape-wedge animate-spin-slow" />
          <div className="poster-shape w-48 h-48 top-1/3 right-1/3 bg-green-500 opacity-50 shape-circle animate-pulse" />
          <div className="poster-shape w-72 h-72 bottom-10 right-20 bg-blue-500 opacity-40 shape-blob animate-wiggle" />
          <div className="poster-shape w-56 h-56 top-20 left-1/2 bg-purple-500 opacity-45 animate-float-reverse" />
          <div className="poster-shape w-44 h-44 top-1/2 left-10 bg-pink-500 opacity-38 shape-circle animate-bounce-slow" />
          <div className="poster-shape w-36 h-36 bottom-1/4 right-1/2 bg-cyan-500 opacity-42 shape-star animate-spin-slow" />
        </div>
        
        {/* Crisp foreground layer with animations */}
        <div>
          <div className="poster-shape w-96 h-96 top-10 -left-20 bg-red-500 opacity-80 shape-circle transform rotate-12 animate-float" />
          <div className="poster-shape w-64 h-64 top-40 right-10 bg-orange-500 opacity-85 shape-blob transform -rotate-6 animate-bounce-slow" />
          <div className="poster-shape w-80 h-80 bottom-20 left-1/4 bg-yellow-400 opacity-75 shape-wedge transform rotate-45 animate-spin-slow" />
          <div className="poster-shape w-48 h-48 top-1/3 right-1/3 bg-green-500 opacity-90 shape-circle transform rotate-180 animate-pulse" />
          <div className="poster-shape w-72 h-72 bottom-10 right-20 bg-blue-500 opacity-80 shape-blob transform rotate-24 animate-wiggle" />
          <div className="poster-shape w-56 h-56 top-20 left-1/2 bg-purple-500 opacity-85 transform -rotate-12 animate-float-reverse" />
          <div className="poster-shape w-40 h-40 bottom-1/3 left-10 bg-pink-500 opacity-75 shape-star animate-spin-slow" />
          <div className="poster-shape w-32 h-32 top-2/3 right-1/4 bg-cyan-500 opacity-70 shape-circle transform rotate-90 animate-bounce-slow" />
          <div className="poster-shape w-24 h-24 top-1/4 left-3/4 bg-lime-500 opacity-80 transform rotate-45 animate-pulse" />
          <div className="poster-shape w-60 h-60 top-1/2 left-1/3 bg-indigo-500 opacity-60 shape-blob blend-multiply animate-wiggle" />
          <div className="poster-shape w-44 h-44 bottom-1/2 right-10 bg-rose-500 opacity-78 shape-wedge animate-float" />
          <div className="poster-shape w-28 h-28 top-3/4 left-1/4 bg-emerald-500 opacity-82 shape-circle animate-spin-slow" />
          <div className="poster-shape w-52 h-52 top-10 right-1/3 bg-amber-500 opacity-77 shape-blob animate-bounce-slow" />
          <div className="poster-shape w-36 h-36 bottom-10 left-2/3 bg-violet-500 opacity-73 shape-star animate-pulse" />
        </div>
        
        {/* Floating particles for extra dynamism */}
        <div className="absolute inset-0">
          <div className="absolute w-3 h-3 bg-red-400 rounded-full top-1/4 left-1/5 animate-float opacity-60"></div>
          <div className="absolute w-2 h-2 bg-yellow-400 rounded-full top-3/4 right-1/4 animate-bounce-slow opacity-70"></div>
          <div className="absolute w-4 h-4 bg-blue-400 rounded-full bottom-1/3 left-2/3 animate-wiggle opacity-50"></div>
          <div className="absolute w-2 h-2 bg-green-400 rounded-full top-1/2 right-1/6 animate-float-reverse opacity-65"></div>
          <div className="absolute w-3 h-3 bg-purple-400 rounded-full bottom-1/4 right-2/3 animate-pulse opacity-55"></div>
          <div className="absolute w-1 h-1 bg-orange-400 rounded-full top-1/6 left-3/4 animate-spin-slow opacity-80"></div>
          <div className="absolute w-2 h-2 bg-pink-400 rounded-full bottom-1/6 left-1/3 animate-bounce-slow opacity-60"></div>
          <div className="absolute w-3 h-3 bg-cyan-400 rounded-full top-2/3 left-1/6 animate-wiggle opacity-45"></div>
        </div>
        
        {/* Enhanced readability overlay with subtle gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/40 via-white/25 to-white/35" />
        <div className="absolute inset-0 bg-white/20" />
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