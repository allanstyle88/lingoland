import React from 'react';
import { VocabularyCard } from '../types';
import { Volume2, Star, MessageCircle } from 'lucide-react';

interface FlashCardProps {
  card: VocabularyCard;
  onPlayAudio: (text: string) => void;
  variant?: 'large' | 'small';
}

export const FlashCard: React.FC<FlashCardProps> = ({ card, onPlayAudio, variant = 'large' }) => {
  const [isFlipped, setIsFlipped] = React.useState(false);

  const handleCardClick = () => {
    setIsFlipped(!isFlipped);
  };

  const playWord = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlayAudio(card.word);
  };

  const playSentence = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlayAudio(card.funFact);
  };

  if (variant === 'small') {
     return (
       <div 
        className={`${card.color} rounded-3xl p-4 shadow-lg flex flex-col items-center justify-center aspect-square border-4 border-white transform transition-all hover:scale-105 active:scale-95 cursor-pointer`}
        onClick={handleCardClick}
       >
          <div className="text-6xl mb-2 filter drop-shadow-md">{card.emoji}</div>
          <h3 className="text-xl font-bold text-gray-700 font-bubble">{card.word}</h3>
       </div>
     );
  }

  return (
    <div className="perspective-1000 w-full max-w-sm h-96 cursor-pointer group" onClick={handleCardClick}>
      <div className={`relative w-full h-full transition-all duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front */}
        <div className={`absolute w-full h-full backface-hidden ${card.color} rounded-[40px] border-8 border-white shadow-2xl flex flex-col items-center justify-center p-6`}>
           {/* Top decoration */}
           <div className="absolute top-4 right-4 text-yellow-400">
             <Star className="w-8 h-8 fill-current animate-spin-slow" />
           </div>

           <div className="text-[120px] mb-4 filter drop-shadow-lg animate-wiggle">
             {card.emoji}
           </div>
           
           <h2 className="text-5xl font-black text-slate-800 font-bubble tracking-wide mb-2">{card.word}</h2>
           
           <button 
             onClick={playWord}
             className="mt-6 bg-white hover:bg-yellow-100 text-yellow-500 rounded-full p-4 shadow-lg transition-transform hover:scale-110 active:scale-90"
             aria-label="Play word audio"
           >
             <Volume2 size={40} strokeWidth={3} />
           </button>
           
           {/* 'Tap to flip' text removed */}
        </div>

        {/* Back */}
        <div className={`absolute w-full h-full backface-hidden rotate-y-180 bg-white rounded-[40px] border-8 border-slate-200 shadow-xl flex flex-col items-center justify-center p-8`}>
           <h3 className="text-4xl font-bold text-slate-700 mb-6">{card.translation}</h3>
           <div className="bg-yellow-50 p-6 rounded-2xl border-2 border-yellow-200 text-center w-full">
             <span className="text-3xl block mb-2">💡</span>
             <p className="text-xl text-slate-600 font-medium leading-relaxed">
               {card.funFact}
             </p>
           </div>
           
           <button 
             onClick={playSentence}
             className="mt-8 flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-600 px-6 py-3 rounded-full font-bold transition-all hover:scale-105 active:scale-95 shadow-sm"
           >
             <MessageCircle size={24} />
             Read Sentence
           </button>
        </div>
      </div>
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-180 { transform: rotateY(180deg); }
      `}</style>
    </div>
  );
};