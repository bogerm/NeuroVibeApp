import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGemini } from '../hooks/useGemini';
import { useStore } from '../store';
import { BrainCircuit, Loader2, ArrowRight, MessageSquare, BookOpen, User, CheckCircle2 } from 'lucide-react';

const STEPS = {
  INTRO: 0,
  TEST: 1,
  REFLECTION: 2,
  PREFS: 3,
};

const TEST_TEXT = `
The "Memory Palace," or Method of Loci, is a mnemonic device adopted in ancient Roman and Greek rhetorical treatises. 
It relies on spatial relationships to establish order and recollection of memorial content. 
By mentally placing information in specific physical locations, one can later retrieve it by "walking" through that space.
`;

const Onboarding: React.FC = () => {
  const [step, setStep] = useState(STEPS.INTRO);
  
  // Form State
  const [name, setName] = useState('');
  const [readingAnswers, setReadingAnswers] = useState('');
  const [selfExplanation, setSelfExplanation] = useState('');
  const [preferences, setPreferences] = useState('');
  
  const { createProfile, isLoading, error } = useGemini();
  const { setProfile } = useStore();
  const navigate = useNavigate();

  const handleNext = () => setStep(prev => prev + 1);
  const handleBack = () => setStep(prev => prev - 1);

  const handleSubmit = async () => {
    if (!name || !readingAnswers || !selfExplanation) return;

    const profile = await createProfile({ 
      name, 
      readingAnswers, 
      selfExplanation, 
      preferences 
    });
    
    if (profile) {
      setProfile(profile);
      navigate('/profile');
    }
  };

  const renderStep = () => {
    switch (step) {
      case STEPS.INTRO:
        return (
          <div className="space-y-6 animate-in slide-in-from-right-8 fade-in duration-300">
             <div className="text-center">
                <div className="inline-flex items-center justify-center p-4 bg-accent-500/10 rounded-full mb-6">
                  <User className="w-8 h-8 text-accent-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Let's get to know you</h2>
                <p className="text-slate-400">First, what should we call you?</p>
             </div>
             <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-4 text-white text-lg text-center focus:ring-2 focus:ring-accent-500 focus:border-transparent outline-none transition-all placeholder:text-slate-600"
              placeholder="Your Name"
              autoFocus
            />
            <button
              onClick={handleNext}
              disabled={!name.trim()}
              className="w-full bg-accent-600 hover:bg-accent-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-xl transition-all"
            >
              Next Step
            </button>
          </div>
        );

      case STEPS.TEST:
        return (
          <div className="space-y-6 animate-in slide-in-from-right-8 fade-in duration-300">
             <div className="text-center">
                <div className="inline-flex items-center justify-center p-4 bg-blue-500/10 rounded-full mb-6">
                  <BookOpen className="w-8 h-8 text-blue-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Quick Challenge</h2>
                <p className="text-slate-400">Read this short text below.</p>
             </div>
             
             <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700 text-slate-200 italic font-serif leading-relaxed">
               "{TEST_TEXT.trim()}"
             </div>

             <div>
               <label className="block text-sm font-medium text-slate-300 mb-2">In one sentence, what is the main idea?</label>
               <textarea
                value={readingAnswers}
                onChange={(e) => setReadingAnswers(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none resize-none h-24"
                placeholder="The text is about..."
              />
             </div>
             
             <div className="flex gap-3">
               <button onClick={handleBack} className="px-6 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800">Back</button>
               <button
                onClick={handleNext}
                disabled={!readingAnswers.trim()}
                className="flex-1 bg-accent-600 hover:bg-accent-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl transition-all"
              >
                Next
              </button>
             </div>
          </div>
        );

      case STEPS.REFLECTION:
        return (
          <div className="space-y-6 animate-in slide-in-from-right-8 fade-in duration-300">
             <div className="text-center">
                <div className="inline-flex items-center justify-center p-4 bg-purple-500/10 rounded-full mb-6">
                  <BrainCircuit className="w-8 h-8 text-purple-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">How did you think?</h2>
                <p className="text-slate-400">Be honest, there are no wrong answers.</p>
             </div>
             
             <div>
               <label className="block text-sm font-medium text-slate-300 mb-2">
                 Did you visualize the "walking"? Did you skim for keywords? Did you relate it to something else?
               </label>
               <textarea
                value={selfExplanation}
                onChange={(e) => setSelfExplanation(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none resize-none h-32"
                placeholder="I noticed that I..."
              />
             </div>
             
             <div className="flex gap-3">
               <button onClick={handleBack} className="px-6 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800">Back</button>
               <button
                onClick={handleNext}
                disabled={!selfExplanation.trim()}
                className="flex-1 bg-accent-600 hover:bg-accent-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl transition-all"
              >
                Next
              </button>
             </div>
          </div>
        );

      case STEPS.PREFS:
        return (
          <div className="space-y-6 animate-in slide-in-from-right-8 fade-in duration-300">
             <div className="text-center">
                <div className="inline-flex items-center justify-center p-4 bg-emerald-500/10 rounded-full mb-6">
                  <MessageSquare className="w-8 h-8 text-emerald-500" />
                </div>
                <h2 className="text-2xl font-bold text-white mb-2">Final Preferences</h2>
                <p className="text-slate-400">Anything else we should know?</p>
             </div>
             
             <div>
               <label className="block text-sm font-medium text-slate-300 mb-2">
                 Do you prefer detailed diagrams, audiobooks, bullet points, or stories?
               </label>
               <textarea
                value={preferences}
                onChange={(e) => setPreferences(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none resize-none h-32"
                placeholder="I usually prefer..."
              />
             </div>

             {error && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
                  {error}
                </div>
              )}
             
             <div className="flex gap-3">
               <button onClick={handleBack} disabled={isLoading} className="px-6 py-3 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800">Back</button>
               <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="flex-1 bg-accent-600 hover:bg-accent-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Analyzing Profile...</span>
                  </>
                ) : (
                  <>
                    <span>Generate My Profile</span>
                    <CheckCircle2 className="w-5 h-5" />
                  </>
                )}
              </button>
             </div>
          </div>
        );
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 px-4">
      {/* Progress Bar */}
      <div className="flex gap-2 mb-8">
        {[0, 1, 2, 3].map((s) => (
          <div 
            key={s} 
            className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${s <= step ? 'bg-accent-500' : 'bg-slate-800'}`}
          />
        ))}
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-xl backdrop-blur-sm min-h-[400px] flex flex-col justify-center">
        {renderStep()}
      </div>
    </div>
  );
};

export default Onboarding;