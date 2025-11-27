
import React, { useState, useEffect } from 'react';
import { AppMode, Category, VocabularyCard, LoadingState } from './types';
import { CATEGORIES, STARTER_CARDS } from './constants';
import { generateNewCards, generateSpeech } from './services/geminiService';
import { Mascot } from './components/Mascot';
import { FlashCard } from './components/FlashCard';
import { ChevronLeft, Gamepad2, BookOpen, Sparkles, Check, X, Volume2 } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.MENU);
  const [category, setCategory] = useState<Category | null>(null);
  const [cards, setCards] = useState<VocabularyCard[]>(STARTER_CARDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mascotState, setMascotState] = useState<'happy' | 'talking' | 'thinking'>('happy');
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  
  // Quiz State
  const [score, setScore] = useState(0);
  const [quizOptions, setQuizOptions] = useState<VocabularyCard[]>([]);
  const [quizTarget, setQuizTarget] = useState<VocabularyCard | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<'correct' | 'wrong' | null>(null);

  // Swipe State
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const minSwipeDistance = 50;

  // Swipe Handlers
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe && currentIndex < cards.length - 1) {
       // Swipe Left -> Next
       setCurrentIndex(i => i + 1);
    }
    if (isRightSwipe && currentIndex > 0) {
       // Swipe Right -> Prev
       setCurrentIndex(i => i - 1);
    }
  };

  // Audio Playback
  const playAudio = async (text: string) => {
    setMascotState('talking');
    
    // Create a minimum duration promise to ensure the animation is visible
    // even if the TTS is instant (Web Speech API is very fast)
    const minAnimationTime = new Promise(resolve => setTimeout(resolve, 1000));
    const speechTask = generateSpeech(text);

    // Wait for both the speech to finish AND the minimum time to pass
    await Promise.all([speechTask, minAnimationTime]);
    
    setMascotState('happy');
  };

  // Load category logic
  const handleSelectCategory = async (cat: Category) => {
    setCategory(cat);
    setLoadingState(LoadingState.LOADING);
    setMascotState('thinking');
    
    // First, try to find existing cards for this category or generate new ones
    // We use id matching (e.g., 'animals' matches 'animals-1')
    const existing = STARTER_CARDS.filter(c => c.id.includes(cat.id));
    
    if (existing.length > 0) {
        setCards(existing);
        setLoadingState(LoadingState.SUCCESS);
    } else {
        // Generate via Gemini
        const newCards = await generateNewCards(cat.promptTopic);
        if (newCards.length > 0) {
            setCards(newCards);
            setLoadingState(LoadingState.SUCCESS);
        } else {
            // Fallback
            setCards(STARTER_CARDS);
            setLoadingState(LoadingState.ERROR);
        }
    }
    
    setMascotState('happy');
    setMode(AppMode.LEARN);
    setCurrentIndex(0);
  };

  // Setup Quiz
  const startQuiz = () => {
    if (cards.length < 2) return;
    setMode(AppMode.QUIZ);
    setScore(0);
    nextQuizQuestion();
  };

  const nextQuizQuestion = () => {
    setQuizFeedback(null);
    const target = cards[Math.floor(Math.random() * cards.length)];
    let options = [target];
    while (options.length < 4 && options.length < cards.length) {
        const random = cards[Math.floor(Math.random() * cards.length)];
        if (!options.find(o => o.id === random.id)) {
            options.push(random);
        }
    }
    // Shuffle
    options = options.sort(() => Math.random() - 0.5);
    setQuizTarget(target);
    setQuizOptions(options);
    playAudio(`Where is the ${target.word}?`);
  };

  const handleQuizAnswer = (card: VocabularyCard) => {
    if (!quizTarget) return;
    if (card.id === quizTarget.id) {
        setScore(s => s + 1);
        setQuizFeedback('correct');
        playAudio("Great Job!");
        setTimeout(nextQuizQuestion, 1500);
    } else {
        setQuizFeedback('wrong');
        playAudio("Try again!");
        setTimeout(() => setQuizFeedback(null), 1000);
    }
  };

  // Render Screens
  const renderMenu = () => (
    <div className="flex flex-col h-full w-full bg-gradient-to-b from-green-50 to-blue-50">
      <div className="flex-none p-6 pb-2">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-4xl font-bubble text-green-600">LingoLand</h1>
          <div className="bg-yellow-300 p-2 rounded-full shadow-md">
              <span className="text-2xl">🌟</span>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <Mascot expression={mascotState} onClick={() => playAudio("Hello! Let's learn English!")} />
          <div className="bg-white px-6 py-3 rounded-2xl shadow-sm mt-4 border-2 border-green-100">
              <p className="text-green-700 font-bold text-center">Choose a topic!</p>
          </div>
        </div>
      </div>

      {/* Internal scroll container for categories */}
      <div className="flex-1 overflow-y-auto px-6 pb-8">
        <div className="grid grid-cols-2 gap-4">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleSelectCategory(cat)}
              className={`${cat.color} p-4 rounded-3xl shadow-lg transform transition hover:scale-105 active:scale-95 flex flex-col items-center justify-center h-36 border-b-8 border-black/10`}
            >
              <span className="text-5xl mb-2 filter drop-shadow-sm">{cat.icon}</span>
              <span className="text-white font-bubble text-xl tracking-wide shadow-black text-center leading-tight">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderLearn = () => (
    <div 
      className="h-full w-full flex flex-col bg-sky-50 relative overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 z-10 shrink-0">
        <button onClick={() => setMode(AppMode.MENU)} className="bg-white p-3 rounded-full shadow-md text-slate-500 hover:text-green-500 transition-colors">
           <ChevronLeft size={28} strokeWidth={3} />
        </button>
        <span className="font-bubble text-3xl text-slate-600 truncate max-w-[150px] text-center">{category?.name}</span>
        <button onClick={startQuiz} className="bg-purple-500 text-white px-4 py-2 rounded-full shadow-md flex items-center gap-2 font-bold animate-pulse hover:bg-purple-600 transition-colors">
           <Gamepad2 size={20} /> Play
        </button>
      </div>

      {/* Main Card Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-4 relative min-h-0">
         {loadingState === LoadingState.LOADING ? (
             <div className="text-center">
                 <div className="text-6xl animate-bounce mb-4">🪄</div>
                 <p className="text-2xl font-bubble text-purple-500">Making Magic...</p>
             </div>
         ) : (
            <div className="w-full flex flex-col items-center h-full justify-center">
                {cards.length > 0 && (
                    <>
                        <FlashCard 
                            card={cards[currentIndex]} 
                            onPlayAudio={playAudio} 
                        />
                        
                        {/* Navigation Controls */}
                        <div className="flex items-center justify-between w-full max-w-xs mt-6 px-2 shrink-0 z-20">
                            <button 
                                disabled={currentIndex === 0}
                                onClick={() => setCurrentIndex(i => Math.max(0, i-1))}
                                className="p-3 bg-white rounded-full shadow-md disabled:opacity-30 disabled:cursor-not-allowed text-green-500 hover:bg-green-50 active:scale-95 transition-all"
                            >
                                <ChevronLeft size={32} strokeWidth={4} />
                            </button>

                            {/* Pagination Indicator - Switches to Progress Bar if many items */}
                            <div className="flex-1 flex justify-center mx-4">
                                {cards.length <= 10 ? (
                                    <div className="flex gap-1.5 flex-wrap justify-center">
                                        {cards.map((_, idx) => (
                                            <div 
                                                key={idx} 
                                                className={`w-2.5 h-2.5 rounded-full transition-colors ${idx === currentIndex ? 'bg-green-500 scale-125' : 'bg-green-200'}`} 
                                            />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center w-full">
                                         <span className="font-bubble text-xl text-slate-500 mb-1">
                                            {currentIndex + 1} / {cards.length}
                                         </span>
                                         <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden shadow-inner">
                                             <div 
                                                className="h-full bg-green-500 transition-all duration-300 ease-out rounded-full"
                                                style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }}
                                             />
                                         </div>
                                    </div>
                                )}
                            </div>

                            <button 
                                disabled={currentIndex === cards.length - 1}
                                onClick={() => setCurrentIndex(i => Math.min(cards.length - 1, i+1))}
                                className="p-3 bg-white rounded-full shadow-md disabled:opacity-30 disabled:cursor-not-allowed text-green-500 hover:bg-green-50 active:scale-95 transition-all"
                            >
                                <ChevronLeft size={32} strokeWidth={4} className="rotate-180" />
                            </button>
                        </div>
                    </>
                )}
            </div>
         )}
      </div>
      
      {/* Mascot Helper */}
      <div className="absolute -bottom-4 -right-4 z-0 opacity-50 pointer-events-none transform scale-75">
         <Mascot expression={mascotState} />
      </div>
    </div>
  );

  const renderQuiz = () => (
    <div className="flex flex-col h-full w-full bg-purple-50">
        <div className="flex items-center justify-between p-6 shrink-0">
            <button onClick={() => setMode(AppMode.LEARN)} className="bg-white p-3 rounded-full shadow-md text-slate-500 hover:text-purple-500 transition-colors">
               <BookOpen size={24} />
            </button>
            <div className="bg-white px-6 py-2 rounded-full shadow-sm border-2 border-purple-200">
               <span className="font-bubble text-2xl text-purple-600">Score: {score}</span>
            </div>
        </div>

        <div className="flex-1 flex flex-col items-center p-6 overflow-y-auto">
            <div className="mb-8 text-center shrink-0">
                <Mascot expression="talking" />
                <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-md mt-4 border-2 border-purple-200 inline-block">
                    <h2 className="text-2xl font-bold text-slate-700">
                        Find the <span className="text-purple-600 underline">{quizTarget?.word}</span>!
                    </h2>
                </div>
                <button onClick={() => playAudio(quizTarget?.word || '')} className="mt-2 text-purple-400 bg-white rounded-full p-2 shadow-sm hover:scale-110 transition-transform">
                    <Volume2 size={20} />
                </button>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
                {quizOptions.map((card) => (
                    <div 
                        key={card.id}
                        onClick={() => handleQuizAnswer(card)}
                        className={`relative aspect-square rounded-3xl flex items-center justify-center text-8xl shadow-lg border-b-8 transition-all cursor-pointer active:scale-95 bg-white border-slate-100 hover:border-purple-200`}
                    >
                        {card.emoji}
                        
                        {/* Feedback Overlay */}
                        {quizFeedback && card.id === quizTarget?.id && quizFeedback === 'correct' && (
                             <div className="absolute inset-0 bg-green-500/20 rounded-2xl flex items-center justify-center animate-pop">
                                 <Check className="text-green-600 w-20 h-20 drop-shadow-lg" strokeWidth={4} />
                             </div>
                        )}
                        {quizFeedback && card.id !== quizTarget?.id && quizFeedback === 'wrong' && (
                             <div className="absolute inset-0 hidden" /> 
                        )}
                    </div>
                ))}
            </div>
        </div>
        
        {/* Full screen feedback overlay for wrong answer */}
        {quizFeedback === 'wrong' && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                 <X className="text-red-500 w-32 h-32 drop-shadow-2xl animate-pop" strokeWidth={4} />
            </div>
        )}
    </div>
  );

  // Main container uses 100dvh (Dynamic Viewport Height) to handle mobile browser bars correctly
  // overflow-hidden prevents body scroll
  return (
    <div className="h-[100dvh] w-screen overflow-hidden bg-white text-slate-800">
      {mode === AppMode.MENU && renderMenu()}
      {mode === AppMode.LEARN && renderLearn()}
      {mode === AppMode.QUIZ && renderQuiz()}
    </div>
  );
};

export default App;
