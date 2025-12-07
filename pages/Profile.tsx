import React, { useState, useEffect } from 'react';
import { useStore } from '../store';
import { User, Brain, Zap, Target, Save, Check, Activity, BarChart2, Layers } from 'lucide-react';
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
    <div className="space-y-8 pb-10">
      {/* Profile Header */}
      <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row gap-6 items-start relative overflow-hidden">
        <div className="w-20 h-20 rounded-full bg-gradient-to-br from-accent-500 to-cyan-500 flex items-center justify-center flex-shrink-0 shadow-lg">
          <User className="w-10 h-10 text-white" />
        </div>
        <div className="flex-1 z-10 w-full">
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
              {profile.processing_style.replace('-', ' ')} thinker
            </span>
             {profile.prefers.map((pref, i) => (
               <span key={i} className="px-3 py-1 rounded-full bg-slate-700 border border-slate-600 text-slate-300 text-sm font-medium">
                 {pref}
               </span>
             ))}
          </div>
          
          <p className="text-slate-300 leading-relaxed italic border-l-2 border-slate-600 pl-4">
            {profile.bio}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Cognitive Style Analysis */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Cognitive Analysis
          </h3>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Processing Style</span>
                <span className="text-white font-medium capitalize">{profile.processing_style.replace('-', ' ')}</span>
              </div>
              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-500 rounded-full w-3/4"></div>
              </div>
            </div>

            <div>
               <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Detail Tolerance</span>
                <span className="text-white font-medium capitalize">{profile.detail_tolerance}</span>
              </div>
               <div className="grid grid-cols-3 gap-1 h-2">
                  <div className={`rounded-l-full ${['low','medium','high'].includes(profile.detail_tolerance) ? 'bg-cyan-500' : 'bg-slate-700'}`}></div>
                  <div className={`${['medium','high'].includes(profile.detail_tolerance) ? 'bg-cyan-500' : 'bg-slate-700'}`}></div>
                  <div className={`rounded-r-full ${['high'].includes(profile.detail_tolerance) ? 'bg-cyan-500' : 'bg-slate-700'}`}></div>
               </div>
            </div>
          </div>
        </div>

        {/* Reading Behavior */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
           <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-purple-400" />
            Reading Behavior
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
             <div className="bg-slate-900/50 p-4 rounded-lg">
                <span className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Compression</span>
                <span className="text-2xl font-bold text-purple-400">{Math.round((profile.reading_behavior.compression_quality || 0.8) * 100)}%</span>
             </div>
             <div className="bg-slate-900/50 p-4 rounded-lg">
                <span className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Summary</span>
                <span className="text-lg font-bold text-white capitalize">{profile.reading_behavior.summary_length}</span>
             </div>
             <div className="bg-slate-900/50 p-4 rounded-lg col-span-2">
                <span className="block text-xs text-slate-500 uppercase tracking-wider mb-1">Attention Jumps</span>
                <span className="text-lg font-bold text-white capitalize">{profile.reading_behavior.jumping_behavior}</span>
             </div>
          </div>
        </div>
      </div>

      {/* Recommended Strategies */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" />
          Recommended Strategies
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {profile.recommended_strategies.map((s, i) => (
            <div key={i} className="flex items-center gap-3 bg-slate-900/50 p-3 rounded-lg border border-slate-800/50">
              <span className="w-2 h-2 rounded-full bg-yellow-400 flex-shrink-0" />
              <span className="text-slate-200 capitalize">{s.replace(/_/g, ' ')}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
          <Layers className="w-6 h-6 text-slate-500 mx-auto mb-2" />
          <div className="text-3xl font-bold text-white mb-1">{palaces.length}</div>
          <div className="text-xs text-slate-500 uppercase tracking-wider">Palaces</div>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center">
          <Brain className="w-6 h-6 text-slate-500 mx-auto mb-2" />
          <div className="text-3xl font-bold text-white mb-1">{drills.length}</div>
          <div className="text-xs text-slate-500 uppercase tracking-wider">Drills</div>
        </div>
      </div>
    </div>
  );
};

export default Profile;