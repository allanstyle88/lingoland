import React from 'react';

interface MascotProps {
  expression: 'happy' | 'talking' | 'thinking';
  onClick?: () => void;
}

export const Mascot: React.FC<MascotProps> = ({ expression, onClick }) => {
  return (
    <div 
      className="relative w-32 h-32 cursor-pointer animate-float transition-transform hover:scale-110"
      onClick={onClick}
    >
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-xl">
        {/* Body */}
        <circle cx="100" cy="110" r="70" fill="#FCD34D" /> 
        <ellipse cx="100" cy="150" rx="40" ry="30" fill="#FDE68A" />
        
        {/* Ears */}
        <path d="M40 50 L70 80 L30 100 Z" fill="#FCD34D" transform="rotate(-15 50 75)" />
        <path d="M160 50 L130 80 L170 100 Z" fill="#FCD34D" transform="rotate(15 150 75)" />

        {/* Eyes */}
        <circle cx="70" cy="95" r="12" fill="white" />
        <circle cx="130" cy="95" r="12" fill="white" />
        
        {/* Pupils - animate based on expression */}
        <circle cx={expression === 'thinking' ? 70 : 70} cy={expression === 'thinking' ? 90 : 95} r="5" fill="#1F2937">
          {expression === 'talking' && <animate attributeName="cy" values="95;92;95" dur="0.5s" repeatCount="indefinite" />}
        </circle>
        <circle cx={expression === 'thinking' ? 130 : 130} cy={expression === 'thinking' ? 90 : 95} r="5" fill="#1F2937">
           {expression === 'talking' && <animate attributeName="cy" values="95;92;95" dur="0.5s" repeatCount="indefinite" />}
        </circle>

        {/* Nose */}
        <path d="M90 115 L110 115 L100 125 Z" fill="#F87171" />

        {/* Mouth */}
        {expression === 'happy' && (
          <path d="M85 130 Q100 145 115 130" fill="none" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
        )}
        {expression === 'talking' && (
          <circle cx="100" cy="135" r="8" fill="#1F2937">
             <animate attributeName="r" values="5;10;5" dur="0.3s" repeatCount="indefinite" />
          </circle>
        )}
         {expression === 'thinking' && (
          <path d="M90 135 L110 135" fill="none" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
        )}
        
        {/* Whiskers */}
        <path d="M50 110 L20 105" stroke="#FBBF24" strokeWidth="3" />
        <path d="M50 120 L20 125" stroke="#FBBF24" strokeWidth="3" />
        <path d="M150 110 L180 105" stroke="#FBBF24" strokeWidth="3" />
        <path d="M150 120 L180 125" stroke="#FBBF24" strokeWidth="3" />
      </svg>
      {expression === 'talking' && (
         <div className="absolute -top-4 -right-4 bg-white p-2 rounded-xl rounded-bl-none shadow-lg animate-pop">
           <span className="text-2xl">🔊</span>
         </div>
      )}
    </div>
  );
};