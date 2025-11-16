export type Tab = 'conversation' | 'grammar' | 'vocabulary' | 'dictionary' | 'exercise' | 'listening' | 'reading';

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface VocabularyItem {
  word: string;
  article: string;
  meaning: string;
  example: string;
}

export interface Exercise {
  type: 'fill-in-the-blank';
  question: string;
  answer: string;
}

export interface GrammarExplanation {
  explanationDE: string;
  explanationVI: string;
}

export interface ListeningConversation {
  title: string;
  script: string;
  translationVI: string;
}

export interface ReadingVocabulary {
  word: string;
  meaning: string;
}

export interface ReadingText {
  title: string;
  textDE: string;
  vocabulary: ReadingVocabulary[];
  translationVI: string;
}
