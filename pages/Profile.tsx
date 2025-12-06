import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { User, Brain, Zap, Target, Save, Check } from 'lucide-react';
import { Link } from 'react-router-dom';

const Profile: React.FC = () => {
  const { profile, palaces, drills, loadProfile } = useStore();
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (!profile) {
      loadProfile();
    }
  }, [profile, loadProfile]);

  const handleSaveProfile = () => {
    if (profile) {
      localStorage.setItem('neurovibe_profile', JSON.stringify(profile));
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    }
  };

  if (!profile) {
    return (
      <div className="text-center pt-20">
        <h2 className="text-2xl font-bold text-white mb-4">No Profile Found</h2>
        <Link to="/" className="inline-block bg-accent-600 px-6 py-3 rounded-lg text-white font-bold hover:bg-accent-500 transition-colors">
          Create Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Profile Header */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start relative overflow-hidden">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-500 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-lg">
          <User className="w-10 h-10 text-white" />
        </div>
        <div className="flex-1 z-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
            <h1 className="text-3xl font-bold text-white">{profile.name}</h1>
            <button
              onClick={handleSaveProfile}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all duration-300 ${
                isSaved 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50' 
                  : 'bg-slate-700 hover:bg-slate-600 text-white border border-transparent'
              }`}
            >
              {isSaved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              {isSaved ? 'Saved Locally' : 'Save Profile'}
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="px-3 py-1 rounded-full bg-accent-500/10 border border-accent-500/20 text-accent-300 text-sm font-medium flex items-center gap-1">
              <Brain className="w-3 h-3" />
              {profile.learningStyle} Learner
            </span>
          </div>
          <p className="text-slate-300 leading-relaxed italic border-l-2 border-slate-600 pl-4">
            {profile.bio}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            Cognitive Strengths
          </h3>
          <ul className="space-y-3">
            {profile.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 mt-2 flex-shrink-0" />
                <span className="text-slate-300">{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Areas for Growth */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-rose-400" />
            Growth Areas
          </h3>
          <ul className="space-y-3">
            {profile.weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 mt-2 flex-shrink-0" />
                <span className="text-slate-300">{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-white mb-1">{palaces.length}</div>
          <div className="text-xs text-slate-500 uppercase tracking-wider">Memory Palaces</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
          <div className="text-3xl font-bold text-white mb-1">{drills.length}</div>
          <div className="text-xs text-slate-500 uppercase tracking-wider">Drills Completed</div>
        </div>
      </div>
    </div>
  );
};

export default Profile;