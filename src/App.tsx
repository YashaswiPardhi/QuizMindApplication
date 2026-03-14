import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Timer, 
  Trophy, 
  ChevronRight, 
  RotateCcw, 
  CheckCircle2, 
  XCircle,
  Sparkles,
  BookOpen,
  Globe,
  History,
  FlaskConical,
  Palette
} from 'lucide-react';
import { generateQuizQuestions } from './services/geminiService';
import { Question, QuizCategory } from './types';

const CATEGORIES: QuizCategory[] = [
  { id: 'general', name: 'General Knowledge', icon: 'Globe', description: 'Test your broad knowledge of the world.' },
  { id: 'science', name: 'Science', icon: 'FlaskConical', description: 'From atoms to galaxies.' },
  { id: 'history', name: 'History', icon: 'History', description: 'Journey through the past.' },
  { id: 'art', name: 'Art & Culture', icon: 'Palette', description: 'Explore creativity and traditions.' },
  { id: 'custom', name: 'AI Custom Topic', icon: 'Sparkles', description: 'Type any topic and let AI build a quiz for you!' },
];

const IconMap: Record<string, any> = {
  Globe,
  FlaskConical,
  History,
  Palette,
  Sparkles,
};

export default function App() {
  const [step, setStep] = useState<'landing' | 'category' | 'loading' | 'quiz' | 'result'>('landing');
  const [selectedCategory, setSelectedCategory] = useState<QuizCategory | null>(null);
  const [customTopic, setCustomTopic] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(30);
  const [isAnswered, setIsAnswered] = useState(false);

  const startQuiz = async (category: QuizCategory, topic?: string) => {
    setStep('loading');
    const quizTopic = topic || category.name;
    try {
      const generatedQuestions = await generateQuizQuestions(quizTopic);
      setQuestions(generatedQuestions);
      setCurrentIndex(0);
      setScore(0);
      setUserAnswers({});
      setStep('quiz');
      setTimeLeft(30);
      setIsAnswered(false);
    } catch (error) {
      console.error("Failed to start quiz:", error);
      setStep('category');
    }
  };

  const handleAnswer = (answer: string) => {
    if (isAnswered) return;
    
    const currentQuestion = questions[currentIndex];
    setUserAnswers(prev => ({ ...prev, [currentQuestion.id]: answer }));
    setIsAnswered(true);
    
    if (answer === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = useCallback(() => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setTimeLeft(30);
      setIsAnswered(false);
    } else {
      setStep('result');
    }
  }, [currentIndex, questions.length]);

  useEffect(() => {
    if (step === 'quiz' && !isAnswered) {
      if (timeLeft > 0) {
        const timer = setTimeout(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearTimeout(timer);
      } else {
        handleAnswer(''); // Time's up
      }
    }
  }, [timeLeft, step, isAnswered]);

  const resetQuiz = () => {
    setStep('landing');
    setSelectedCategory(null);
    setCustomTopic('');
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      <div className="max-w-4xl mx-auto px-4 py-8 md:py-16">
        
        <AnimatePresence mode="wait">
          {step === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-8"
            >
              <div className="inline-flex items-center justify-center p-4 bg-white rounded-2xl shadow-sm mb-4">
                <Brain className="w-12 h-12 text-emerald-600" />
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
                QuizMind <span className="text-emerald-600">AI</span>
              </h1>
              <p className="text-xl text-zinc-500 max-w-xl mx-auto">
                Challenge your intellect with dynamic, AI-generated quizzes on any topic imaginable.
              </p>
              <button 
                onClick={() => setStep('category')}
                className="px-8 py-4 bg-[#1A1A1A] text-white rounded-full font-semibold text-lg hover:scale-105 transition-transform shadow-lg flex items-center gap-2 mx-auto"
              >
                Start Exploring <ChevronRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}

          {step === 'category' && (
            <motion.div 
              key="category"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-3xl font-bold">Choose a Category</h2>
                <p className="text-zinc-500">Select a pre-made topic or create your own.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {CATEGORIES.map((cat) => {
                  const Icon = IconMap[cat.icon];
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        if (cat.id !== 'custom') {
                          startQuiz(cat);
                        } else {
                          setSelectedCategory(cat);
                        }
                      }}
                      className={`p-6 bg-white rounded-2xl border border-zinc-100 text-left hover:border-emerald-500 hover:shadow-md transition-all group ${selectedCategory?.id === cat.id ? 'border-emerald-500 ring-2 ring-emerald-50' : ''}`}
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-zinc-50 rounded-xl group-hover:bg-emerald-50 transition-colors">
                          <Icon className="w-6 h-6 text-zinc-600 group-hover:text-emerald-600" />
                        </div>
                        <div>
                          <h3 className="font-bold text-lg">{cat.name}</h3>
                          <p className="text-sm text-zinc-500">{cat.description}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {selectedCategory?.id === 'custom' && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm space-y-4"
                >
                  <label className="block text-sm font-bold uppercase tracking-wider text-zinc-400">Custom Topic</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="e.g. Quantum Physics, 90s Pop Music, Space Exploration..."
                      className="flex-1 px-4 py-3 bg-zinc-50 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                      value={customTopic}
                      onChange={(e) => setCustomTopic(e.target.value)}
                    />
                    <button 
                      disabled={!customTopic.trim()}
                      onClick={() => startQuiz(selectedCategory, customTopic)}
                      className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
                    >
                      Generate
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 'loading' && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 space-y-6"
            >
              <div className="relative">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-20 h-20 border-4 border-zinc-200 border-t-emerald-600 rounded-full"
                />
                <Sparkles className="w-8 h-8 text-emerald-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold">Generating Your Quiz</h3>
                <p className="text-zinc-500 italic">Gemini is crafting unique questions for you...</p>
              </div>
            </motion.div>
          )}

          {step === 'quiz' && questions.length > 0 && (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 rounded-lg">
                    <BookOpen className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-zinc-400 uppercase">Question</p>
                    <p className="font-bold">{currentIndex + 1} of {questions.length}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg transition-colors ${timeLeft < 10 ? 'bg-red-50' : 'bg-zinc-50'}`}>
                    <Timer className={`w-5 h-5 ${timeLeft < 10 ? 'text-red-600' : 'text-zinc-600'}`} />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-zinc-400 uppercase">Time Left</p>
                    <p className={`font-bold ${timeLeft < 10 ? 'text-red-600' : ''}`}>{timeLeft}s</p>
                  </div>
                </div>
              </div>

              <div className="w-full bg-zinc-200 h-2 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                  className="h-full bg-emerald-600"
                />
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100 space-y-8">
                <h2 className="text-2xl md:text-3xl font-bold leading-tight">
                  {questions[currentIndex].question}
                </h2>

                <div className="grid grid-cols-1 gap-3">
                  {questions[currentIndex].options.map((option, idx) => {
                    const isSelected = userAnswers[questions[currentIndex].id] === option;
                    const isCorrect = option === questions[currentIndex].correctAnswer;
                    const showResult = isAnswered;

                    let buttonClass = "p-5 rounded-2xl border-2 text-left font-medium transition-all flex items-center justify-between ";
                    if (!showResult) {
                      buttonClass += "border-zinc-100 hover:border-emerald-500 hover:bg-emerald-50";
                    } else {
                      if (isCorrect) {
                        buttonClass += "border-emerald-500 bg-emerald-50 text-emerald-700";
                      } else if (isSelected && !isCorrect) {
                        buttonClass += "border-red-500 bg-red-50 text-red-700";
                      } else {
                        buttonClass += "border-zinc-100 opacity-50";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={isAnswered}
                        onClick={() => handleAnswer(option)}
                        className={buttonClass}
                      >
                        <span>{option}</span>
                        {showResult && isCorrect && <CheckCircle2 className="w-5 h-5" />}
                        {showResult && isSelected && !isCorrect && <XCircle className="w-5 h-5" />}
                      </button>
                    );
                  })}
                </div>

                {isAnswered && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-6 pt-4 border-t border-zinc-100"
                  >
                    <div className="bg-zinc-50 p-4 rounded-xl">
                      <p className="text-sm font-bold text-zinc-400 uppercase mb-1">Explanation</p>
                      <p className="text-zinc-600">{questions[currentIndex].explanation || "Great job! Move to the next question."}</p>
                    </div>
                    <button 
                      onClick={nextQuestion}
                      className="w-full py-4 bg-[#1A1A1A] text-white rounded-xl font-bold hover:bg-black transition-colors flex items-center justify-center gap-2"
                    >
                      {currentIndex === questions.length - 1 ? 'Finish Quiz' : 'Next Question'} <ChevronRight className="w-5 h-5" />
                    </button>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div 
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8 py-10"
            >
              <div className="relative inline-block">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 12 }}
                  className="w-32 h-32 bg-emerald-100 rounded-full flex items-center justify-center mx-auto"
                >
                  <Trophy className="w-16 h-16 text-emerald-600" />
                </motion.div>
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-2 border-dashed border-emerald-300 rounded-full -m-2"
                />
              </div>

              <div className="space-y-2">
                <h2 className="text-4xl font-bold">Quiz Complete!</h2>
                <p className="text-zinc-500 text-lg">You've mastered the session.</p>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-sm border border-zinc-100 max-w-md mx-auto grid grid-cols-2 gap-8">
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Final Score</p>
                  <p className="text-5xl font-bold text-emerald-600">{score}</p>
                  <p className="text-sm text-zinc-400">out of {questions.length}</p>
                </div>
                <div>
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Accuracy</p>
                  <p className="text-5xl font-bold text-emerald-600">{Math.round((score / questions.length) * 100)}%</p>
                  <p className="text-sm text-zinc-400">well done!</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => startQuiz(selectedCategory!, customTopic)}
                  className="px-8 py-4 bg-[#1A1A1A] text-white rounded-full font-bold hover:scale-105 transition-transform flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" /> Try Again
                </button>
                <button 
                  onClick={resetQuiz}
                  className="px-8 py-4 bg-white border border-zinc-200 rounded-full font-bold hover:bg-zinc-50 transition-colors"
                >
                  Back to Home
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
