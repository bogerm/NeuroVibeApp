import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { useGemini } from '../hooks/useGemini';
import { BookOpen, CheckCircle, XCircle, Play, Loader2, Wand2, Clock, BarChart, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

const ReadingDrill: React.FC = () => {
  const { profile, addDrill, drills } = useStore();
  const { createDrill, createPracticeText, isLoading, error } = useGemini();
  const [inputText, setInputText] = useState('');
  const [activeDrillId, setActiveDrillId] = useState<string | null>(null);
  const [mode, setMode] = useState<'input' | 'reading' | 'quiz'>('input');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  
  // New features state
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerActive) {
      interval = setInterval(() => {
        setElapsedTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <BookOpen className="w-16 h-16 text-slate-600 mb-4" />
        <h2 className="text-xl font-bold mb-2">Profile Required</h2>
        <p className="text-slate-400 mb-4">You need a cognitive profile to generate reading drills.</p>
        <Link to="/" className="text-accent-500 hover:underline">Go to Onboarding</Link>
      </div>
    );
  }

  const handleGenerateText = async () => {
    const interests = profile.bio + " " + (profile.strengths.join(" "));
    const text = await createPracticeText(difficulty, interests);
    if (text) {
      setInputText(text);
    }
  };

  const handleGenerateQuiz = async () => {
    if (!inputText || !profile) return;
    const drill = await createDrill(inputText, profile);
    if (drill) {
      addDrill(drill);
      setActiveDrillId(drill.id);
      setMode('reading');
      setAnswers({});
      setSubmitted(false);
      setElapsedTime(0);
      setIsTimerActive(true);
    }
  };

  const handleFinishReading = () => {
    setIsTimerActive(false);
    setMode('quiz');
  };

  const activeDrill = drills.find(d => d.id === activeDrillId) || drills[0];

  const handleAnswer = (questionIdx: number, optionIdx: number) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [questionIdx]: optionIdx }));
  };

  const calculateScore = () => {
    if (!activeDrill) return 0;
    let correct = 0;
    let scorableQuestions = 0;
    activeDrill.questions.forEach((q, idx) => {
      // Only score questions that have options and a correct answer index
      if (q.options && q.options.length > 0 && q.correctAnswerIndex !== undefined) {
        scorableQuestions++;
        if (answers[idx] === q.correctAnswerIndex) correct++;
      }
    });
    if (scorableQuestions === 0) return 0;
    return Math.round((correct / scorableQuestions) * 100);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Reading Drill</h1>
          <p className="text-slate-400">Test comprehension and recall.</p>
        </div>
        {activeDrill && mode !== 'input' && (
          <button 
            onClick={() => { setMode('input'); setInputText(''); setIsTimerActive(false); }}
            className="text-sm text-accent-400 hover:text-accent-300"
          >
            New Drill
          </button>
        )}
      </header>

      {mode === 'input' && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 flex flex-col h-full">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
            <label className="block text-sm font-medium text-slate-300">
              Study Material
            </label>
            
            <div className="flex items-center gap-2">
              <BarChart className="w-4 h-4 text-slate-400" />
              <select 
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-accent-500 focus:border-accent-500 block p-2 outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
                <option value="Academic">Academic</option>
              </select>
            </div>
          </div>
          
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none h-[50vh] resize-none mb-6 font-mono text-sm leading-relaxed"
            placeholder="Paste your study material here, or generate a practice text..."
          />
          
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          <div className="flex flex-col sm:flex-row gap-3">
             <button
              onClick={handleGenerateText}
              disabled={isLoading}
              className="flex-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isLoading && !inputText ? <Loader2 className="animate-spin w-5 h-5" /> : <Wand2 className="w-5 h-5 text-purple-400" />}
              Generate Text
            </button>
            
            <button
              onClick={handleGenerateQuiz}
              disabled={isLoading || !inputText}
              className="flex-1 bg-accent-600 hover:bg-accent-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {isLoading && inputText ? <Loader2 className="animate-spin w-5 h-5" /> : <Play className="w-5 h-5" />}
              Generate Quiz
            </button>
          </div>
        </div>
      )}

      {mode === 'reading' && activeDrill && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          {/* Metadata about drill strategy */}
          {(activeDrill.recommendedWpm || activeDrill.presentationMode) && (
            <div className="flex gap-4 mb-2">
              {activeDrill.recommendedWpm && (
                 <div className="flex items-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-900/20 px-3 py-1 rounded-full">
                    <Zap className="w-3 h-3" />
                    Target: {activeDrill.recommendedWpm} WPM
                 </div>
              )}
              {activeDrill.presentationMode && (
                 <div className="flex items-center gap-2 text-xs font-mono text-purple-400 bg-purple-900/20 px-3 py-1 rounded-full capitalize">
                    {activeDrill.presentationMode} Mode
                 </div>
              )}
            </div>
          )}

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 md:p-8">
            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-700">
               <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Read carefully</h3>
               <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 rounded-full border border-slate-700">
                  <Clock className={`w-4 h-4 ${isTimerActive ? 'text-accent-400 animate-pulse' : 'text-slate-500'}`} />
                  <span className="font-mono text-slate-200 font-medium">{formatTime(elapsedTime)}</span>
               </div>
            </div>
            
            <div className="prose prose-invert max-w-none text-lg leading-relaxed text-slate-200 h-[60vh] overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-slate-900">
              {activeDrill.textSnippet}
            </div>
          </div>
          <button
            onClick={handleFinishReading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-900/20"
          >
            I'm Ready for Questions
          </button>
        </div>
      )}

      {mode === 'quiz' && activeDrill && (
        <div className="space-y-8 animate-in fade-in">
          <div className="flex justify-end">
            <div className="flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700">
                <Clock className="w-4 h-4 text-slate-500" />
                <span className="font-mono text-slate-400 text-sm">Read time: {formatTime(elapsedTime)}</span>
            </div>
          </div>

          {activeDrill.questions.map((q, qIdx) => (
            <div key={qIdx} className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-slate-700/50 bg-slate-800/80">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-500 font-mono uppercase">
                    {q.type === 'multiple_choice' ? 'Multiple Choice' : 'Open Answer'}
                  </span>
                </div>
                <h3 className="text-lg font-medium text-white">
                  <span className="text-accent-500 mr-2">{qIdx + 1}.</span>
                  {q.question}
                </h3>
              </div>
              <div className="p-4 space-y-2">
                {q.options && q.options.length > 0 ? (
                  q.options.map((opt, oIdx) => {
                    const isSelected = answers[qIdx] === oIdx;
                    const isCorrect = q.correctAnswerIndex === oIdx;
                    
                    let btnClass = "w-full text-left p-4 rounded-lg border transition-all duration-200 ";
                    
                    if (submitted) {
                      if (isCorrect) btnClass += "bg-emerald-500/20 border-emerald-500/50 text-emerald-200";
                      else if (isSelected && !isCorrect) btnClass += "bg-red-500/20 border-red-500/50 text-red-200";
                      else btnClass += "bg-slate-900/50 border-slate-700 opacity-50";
                    } else {
                      if (isSelected) btnClass += "bg-accent-500/20 border-accent-500 text-white ring-1 ring-accent-500";
                      else btnClass += "bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800 hover:border-slate-500";
                    }

                    return (
                      <button
                        key={oIdx}
                        onClick={() => handleAnswer(qIdx, oIdx)}
                        disabled={submitted}
                        className={btnClass}
                      >
                        <div className="flex items-center justify-between">
                          <span>{opt}</span>
                          {submitted && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-400" />}
                          {submitted && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-400" />}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="text-slate-500 italic p-4 text-center">
                    This is an open-ended reflection question. No scoring available.
                  </div>
                )}
              </div>
            </div>
          ))}

          {!submitted ? (
            <button
              onClick={() => setSubmitted(true)}
              // Only disable if there are scorable questions that haven't been answered
              disabled={activeDrill.questions.some((q, idx) => q.type === 'multiple_choice' && answers[idx] === undefined)}
              className="w-full bg-accent-600 hover:bg-accent-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl transition-all"
            >
              Submit Answers
            </button>
          ) : (
            <div className="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center animate-in zoom-in-95">
              <h3 className="text-2xl font-bold text-white mb-2">Drill Complete</h3>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-accent-400 to-cyan-400 mb-4">
                {calculateScore()}%
              </div>
              <p className="text-slate-400 mb-6">
                {calculateScore() === 100 ? "Perfect score! Your retention is excellent." : "Good practice. Keep training!"}
              </p>
              <button
                onClick={() => { setMode('input'); setInputText(''); setIsTimerActive(false); }}
                className="bg-slate-700 hover:bg-slate-600 text-white font-medium py-2 px-6 rounded-lg transition-colors"
              >
                Start New Drill
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReadingDrill;