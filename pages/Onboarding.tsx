import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGemini } from '../hooks/useGemini';
import { useStore } from '../store';
import { BrainCircuit, Loader2, ArrowRight } from 'lucide-react';

const Onboarding: React.FC = () => {
  const [name, setName] = useState('');
  const [learningPref, setLearningPref] = useState('');
  const [hobbies, setHobbies] = useState('');
  
  const { createProfile, isLoading, error } = useGemini();
  const { setProfile } = useStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !learningPref || !hobbies) return;

    const profile = await createProfile({ name, learningPref, hobbies });
    if (profile) {
      setProfile(profile);
      navigate('/profile');
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-accent-500/10 rounded-full mb-4">
          <BrainCircuit className="w-10 h-10 text-accent-500" />
        </div>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
          Welcome to NeuroVibe
        </h1>
        <p className="text-slate-400 mt-2">
          Let's calibrate your cognitive profile to generate personalized learning tools.
        </p>
      </div>

      <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">What should we call you?</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your name"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">How do you prefer to learn?</label>
            <select
              value={learningPref}
              onChange={(e) => setLearningPref(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none"
              disabled={isLoading}
            >
              <option value="">Select a preference...</option>
              <option value="I learn by seeing diagrams and images">Visual (Images/Diagrams)</option>
              <option value="I learn by listening and discussing">Auditory (Listening/Discussing)</option>
              <option value="I learn by doing and moving">Kinesthetic (Doing/Moving)</option>
              <option value="I learn by reading and taking notes">Reading/Writing</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">What are your hobbies or interests?</label>
            <textarea
              value={hobbies}
              onChange={(e) => setHobbies(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none h-24 resize-none"
              placeholder="e.g., Sci-fi movies, gardening, coding, basketball..."
              disabled={isLoading}
            />
            <p className="text-xs text-slate-500 mt-1">We use this to create metaphors you'll understand.</p>
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !name || !learningPref || !hobbies}
            className="w-full flex items-center justify-center space-x-2 bg-accent-600 hover:bg-accent-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-200 shadow-lg shadow-accent-500/20"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <span>Generate Profile</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Onboarding;