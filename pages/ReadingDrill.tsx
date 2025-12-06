import React, { useState } from 'react';
import { useStore } from '../store';
import { useGemini } from '../hooks/useGemini';
import { BookOpen, Timer, CheckCircle, XCircle, Play, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const ReadingDrill: React.FC = () => {
  const { profile, addDrill, drills } = useStore();
  const { createDrill, isLoading, error } = useGemini();
  const [inputText, setInputText] = useState('');
  const [activeDrillId, setActiveDrillId] = useState<string | null>(null);
  const [mode, setMode] = useState<'input' | 'reading' | 'quiz'>('input');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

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

  const handleGenerate = async () => {
    if (!inputText) return;
    const drill = await createDrill(inputText);
    if (drill) {
      addDrill(drill);
      setActiveDrillId(drill.id);
      setMode('reading');
      setAnswers({});
      setSubmitted(false);
    }
  };

  const activeDrill = drills.find(d => d.id === activeDrillId) || drills[0];

  const handleAnswer = (questionIdx: number, optionIdx: number) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [questionIdx]: optionIdx }));
  };

  const calculateScore = () => {
    if (!activeDrill) return 0;
    let correct = 0;
    activeDrill.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctAnswerIndex) correct++;
    });
    return Math.round((correct / activeDrill.questions.length) * 100);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Reading Drill</h1>
          <p className="text-slate-400">Test comprehension and recall.</p>
        </div>
        {activeDrill && mode !== 'input' && (
          <button 
            onClick={() => { setMode('input'); setInputText(''); }}
            className="text-sm text-accent-400 hover:text-accent-300"
          >
            New Drill
          </button>
        )}
      </header>

      {mode === 'input' && (
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Paste text to analyze (Article, Essay, Notes)
          </label>
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none h-48 resize-none mb-4"
            placeholder="Paste your study material here..."
          />
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          <button
            onClick={handleGenerate}
            disabled={isLoading || !inputText}
            className="w-full bg-accent-600 hover:bg-accent-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? <Loader2 className="animate-spin w-5 h-5" /> : <Play className="w-5 h-5" />}
            Generate Quiz
          </button>
        </div>
      )}

      {mode === 'reading' && activeDrill && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 md:p-8">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Read carefully</h3>
            <div className="prose prose-invert max-w-none text-lg leading-relaxed text-slate-200">
              {activeDrill.textSnippet}
            </div>
          </div>
          <button
            onClick={() => setMode('quiz')}
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-900/20"
          >
            I'm Ready for Questions
          </button>
        </div>
      )}

      {mode === 'quiz' && activeDrill && (
        <div className="space-y-8 animate-in fade-in">
          {activeDrill.questions.map((q, qIdx) => (
            <div key={qIdx} className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
              <div className="p-6 border-b border-slate-700/50 bg-slate-800/80">
                <h3 className="text-lg font-medium text-white">
                  <span className="text-accent-500 mr-2">{qIdx + 1}.</span>
                  {q.question}
                </h3>
              </div>
              <div className="p-4 space-y-2">
                {q.options.map((opt, oIdx) => {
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
                })}
              </div>
            </div>
          ))}

          {!submitted ? (
            <button
              onClick={() => setSubmitted(true)}
              disabled={Object.keys(answers).length !== activeDrill.questions.length}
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
                onClick={() => { setMode('input'); setInputText(''); }}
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