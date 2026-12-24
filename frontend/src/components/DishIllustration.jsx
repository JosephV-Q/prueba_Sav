import React, { useEffect, useState } from 'react';
import { Flame, Leaf, Sparkles, UtensilsCrossed, Wine } from 'lucide-react';

export function DishIllustration({ item, compact = false }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [item?.imageUrl]);

  const hasCustomImage = Boolean(item?.imageUrl && !imgError);

  const getIcon = () => {
    switch (item.category) {
      case 'Entradas':
        return <Leaf className="w-6 h-6 text-[#F6F4EF]/90" />;
      case 'Platos Fuertes':
        return <Flame className="w-6 h-6 text-[#C5A059]" />;
      case 'Bebidas':
        return <Wine className="w-6 h-6 text-[#F6F4EF]/90" />;
      case 'Postres':
        return <Sparkles className="w-6 h-6 text-[#C5A059]" />;
      default:
        return <UtensilsCrossed className="w-6 h-6 text-[#F6F4EF]/90" />;
    }
  };

  return (
    <div
      className={`relative overflow-hidden rounded-md flex items-center justify-center shrink-0 select-none ${
        compact ? 'w-14 h-14' : 'w-full h-36'
      }`}
      style={
        hasCustomImage
          ? undefined
          : {
              background: `linear-gradient(135deg, #0F2A24 0%, ${item.accent || '#183D34'} 100%)`,
            }
      }
    >
      {hasCustomImage ? (
        <img
          src={item.imageUrl}
          alt={item.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <>
          {/* Subtle geometric plate rings */}
          <svg
            className="absolute inset-0 w-full h-full opacity-20"
            viewBox="0 0 200 120"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="100" cy="60" r="46" fill="none" stroke="#F6F4EF" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="100" cy="60" r="32" fill="none" stroke="#C5A059" strokeWidth="1.2" />
            <path d="M 15 105 Q 100 85 185 105" fill="none" stroke="#F6F4EF" strokeWidth="0.8" />
          </svg>

          <div className="relative z-10 flex flex-col items-center gap-1">
            <div className="w-11 h-11 rounded-full bg-[#0F2A24]/60 backdrop-blur-sm border border-[#C5A059]/40 flex items-center justify-center shadow-inner">
              {getIcon()}
            </div>
            {!compact && (
              <span className="font-display italic text-xs tracking-widest text-[#F6F4EF]/80 uppercase">
                {item.category}
              </span>
            )}
          </div>
        </>
      )}

      {!compact && (
        <span className="absolute top-2.5 right-2.5 text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-sm bg-[#0F2A24]/80 text-[#C5A059] border border-[#C5A059]/30 backdrop-blur-xs">
          {item.prepTime} min
        </span>
      )}
    </div>
  );
}
