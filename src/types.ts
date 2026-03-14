export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface QuizState {
  questions: Question[];
  currentQuestionIndex: number;
  score: number;
  isFinished: boolean;
  userAnswers: Record<string, string>;
  timeRemaining: number;
}

export type QuizCategory = {
  id: string;
  name: string;
  icon: string;
  description: string;
};
