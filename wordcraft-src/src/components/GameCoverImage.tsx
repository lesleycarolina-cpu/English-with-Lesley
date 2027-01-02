import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface GameCoverImageProps {
  src?: string;
  alt: string;
  title: string;
  accentHex: string;
  className?: string;
}

export function GameCoverImage({ src, alt, title, accentHex, className = '' }: GameCoverImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#EFF1F5] text-[#4B5563] ${className}`}
        style={{
          backgroundImage: `radial-gradient(circle at 20% 20%, ${accentHex}18, transparent 60%)`,
        }}
      >
        <BookOpen className="h-8 w-8" style={{ color: accentHex }} aria-hidden="true" />
        <span className="font-display text-sm font-medium text-[#111827]">{title}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
