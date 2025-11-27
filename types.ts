export enum AppMode {
  MENU = 'MENU',
  LEARN = 'LEARN',
  QUIZ = 'QUIZ',
  GENERATING = 'GENERATING'
}

export interface VocabularyCard {
  id: string;
  word: string;
  emoji: string;
  translation: string; // Chinese translation for context
  color: string;
  funFact: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  promptTopic: string;
}

export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}