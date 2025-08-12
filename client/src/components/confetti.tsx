import { useEffect, useState } from "react";

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
}

export function Confetti() {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);
  const [isVisible, setIsVisible] = useState(true);

  const colors = [
    'var(--neon-blue)',
    'var(--neon-pink)', 
    'var(--neon-green)',
    'var(--neon-orange)',
    'var(--electric-purple)',
    '#FFD700', // Gold
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
  ];

  useEffect(() => {
    // Generate initial confetti pieces
    const initialPieces: ConfettiPiece[] = [];
    for (let i = 0; i < 100; i++) {
      initialPieces.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: -10,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        speedX: (Math.random() - 0.5) * 4,
        speedY: Math.random() * 3 + 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
      });
    }
    setPieces(initialPieces);

    // Animation loop
    const animate = () => {
      setPieces(prevPieces => 
        prevPieces.map(piece => ({
          ...piece,
          x: piece.x + piece.speedX,
          y: piece.y + piece.speedY,
          rotation: piece.rotation + piece.rotationSpeed,
          speedY: piece.speedY + 0.1, // gravity
        })).filter(piece => 
          piece.y < window.innerHeight + 50 && 
          piece.x > -50 && 
          piece.x < window.innerWidth + 50
        )
      );
    };

    const animationId = setInterval(animate, 16); // ~60fps

    // Auto-hide after 5 seconds
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
    }, 5000);

    return () => {
      clearInterval(animationId);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!isVisible || pieces.length === 0) return null;

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-50 overflow-hidden"
      data-testid="confetti-container"
    >
      {pieces.map(piece => (
        <div
          key={piece.id}
          className="absolute"
          style={{
            left: `${piece.x}px`,
            top: `${piece.y}px`,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            backgroundColor: piece.color,
            transform: `rotate(${piece.rotation}deg)`,
            borderRadius: Math.random() > 0.5 ? '50%' : '0%',
            opacity: 0.8,
          }}
          data-testid={`confetti-piece-${piece.id}`}
        />
      ))}
    </div>
  );
}
