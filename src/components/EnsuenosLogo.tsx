import React from 'react';

interface EnsuenosLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const EnsuenosLogo: React.FC<EnsuenosLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const sizeMap = {
    sm: { container: 'w-8 h-8', text: 'text-sm' },
    md: { container: 'w-10 h-10', text: 'text-lg' },
    lg: { container: 'w-16 h-16', text: 'text-2xl' },
    xl: { container: 'w-24 h-24', text: 'text-3xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Unicorn Magic SVG Logo Badge */}
      <div className={`relative ${currentSize.container} shrink-0 group`}>
        {/* Glowing Background Pulse */}
        <div className="absolute -inset-1 bg-gradient-to-r from-pink-500 via-cyan-400 to-amber-300 rounded-full blur-md opacity-70 group-hover:opacity-100 transition duration-500 animate-pulse" />

        {/* Vector SVG Emblem */}
        <svg
          viewBox="0 0 200 200"
          className="relative w-full h-full drop-shadow-lg"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer Ring Background */}
          <circle cx="100" cy="100" r="95" fill="#0f172a" stroke="#1e293b" strokeWidth="4" />

          {/* Rainbow Rings */}
          <circle cx="100" cy="100" r="88" stroke="#38bdf8" strokeWidth="6" />
          <circle cx="100" cy="100" r="82" stroke="#facc15" strokeWidth="6" />
          <circle cx="100" cy="100" r="76" stroke="#f472b6" strokeWidth="6" />

          {/* Inner Circle White Canvas */}
          <circle cx="100" cy="100" r="70" fill="#ffffff" />

          {/* Magical Stars */}
          <path d="M145 50 L148 57 L155 58 L150 63 L151 70 L145 66 L139 70 L140 63 L135 58 L142 57 Z" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
          <path d="M165 72 L167 77 L172 78 L168 82 L169 87 L165 84 L161 87 L162 82 L158 78 L163 77 Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="1.5" />
          <path d="M55 105 L57 110 L62 111 L58 115 L59 120 L55 117 L51 120 L52 115 L48 111 L53 110 Z" fill="#f472b6" stroke="#0f172a" strokeWidth="1.5" />

          {/* Unicorn Mane (Pastel Purple & Cyan) */}
          <path d="M105 135 C125 135 145 115 145 85 C145 65 135 50 115 50 C110 50 105 55 100 60 Z" fill="#a855f7" stroke="#0f172a" strokeWidth="3" />
          <path d="M115 125 C130 125 140 110 140 85 C140 70 130 60 118 60 Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
          <path d="M125 115 C135 115 140 100 138 80 C135 70 125 65 118 65 Z" fill="#facc15" stroke="#0f172a" strokeWidth="2" />

          {/* Unicorn Head (White) */}
          <path d="M85 130 C75 130 60 115 60 95 C60 80 75 75 95 75 C105 75 115 85 115 100 C115 120 100 130 85 130 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="4" />

          {/* Horn (Gold Spiral) */}
          <path d="M72 75 L62 42 C62 42 72 48 78 55 L78 72 Z" fill="#facc15" stroke="#0f172a" strokeWidth="3" />
          <path d="M66 65 L76 68" stroke="#0f172a" strokeWidth="2.5" />
          <path d="M68 55 L74 58" stroke="#0f172a" strokeWidth="2.5" />

          {/* Ear (Pink inside) */}
          <path d="M88 72 C88 62 98 58 98 58 C98 58 98 68 92 74 Z" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
          <path d="M90 70 C90 64 96 61 96 61 C96 61 96 67 92 72 Z" fill="#f472b6" />

          {/* Eye & Cheek */}
          <path d="M78 92 C82 96 88 96 92 92" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="98" cy="102" r="7" fill="#f472b6" opacity="0.8" />
          <circle cx="68" cy="98" r="2" fill="#0f172a" />

          {/* Outer Bow / Stars Accent */}
          <path d="M90 12 L110 12 L105 24 L95 24 Z" fill="#38bdf8" stroke="#0f172a" strokeWidth="2" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1 font-black tracking-wider uppercase leading-none">
            <span className="text-pink-400 text-xs sm:text-sm font-extrabold font-serif italic">en</span>
            <span className={`bg-gradient-to-r from-yellow-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent font-black tracking-wide ${currentSize.text} drop-shadow-[0_2px_10px_rgba(244,114,182,0.4)]`}>
              Sueños
            </span>
          </div>
          <span className="text-[10px] tracking-widest text-cyan-300/80 font-bold uppercase">
            Juguetería & Regalería
          </span>
        </div>
      )}
    </div>
  );
};
