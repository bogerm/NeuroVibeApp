import React, { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Onboarding from './pages/Onboarding';
import MemoryPalace from './pages/MemoryPalace';
import ReadingDrill from './pages/ReadingDrill';
import Profile from './pages/Profile';
import { AppProvider } from './store';
import { Lock, ExternalLink, ArrowRight } from 'lucide-react';

const App: React.FC = () => {
  const [hasKey, setHasKey] = useState<boolean>(false);
  const [checking, setChecking] = useState<boolean>(true);

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const selected = await window.aistudio.hasSelectedApiKey();
        setHasKey(selected);
      } else {
        // Fallback for local development or environments without the injection
        setHasKey(true);
      }
      setChecking(false);
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      await window.aistudio.openSelectKey();
      // Assume success to handle race condition
      setHasKey(true);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-slate-800 rounded-full mb-4"></div>
          <div className="h-4 w-32 bg-slate-800 rounded"></div>
        </div>
      </div>
    );
  }

  if (!hasKey) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl text-center">
          <div className="w-16 h-16 bg-accent-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-accent-500" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-3">API Key Required</h1>
          <p className="text-slate-400 mb-6 leading-relaxed">
            To use the advanced generative features (Gemini 3 Pro & Image Generation), you must select a paid API key from a valid Google Cloud Project.
          </p>
          
          <button
            onClick={handleSelectKey}
            className="w-full bg-accent-600 hover:bg-accent-500 text-white font-bold py-3 px-6 rounded-lg transition-all flex items-center justify-center gap-2 mb-6"
          >
            <span>Select API Key</span>
            <ArrowRight className="w-5 h-5" />
          </button>

          <a 
            href="https://ai.google.dev/gemini-api/docs/billing" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-accent-400 transition-colors"
          >
            <span>Learn about billing requirements</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    );
  }

  return (
    <AppProvider>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Onboarding />} />
            <Route path="/palace" element={<MemoryPalace />} />
            <Route path="/reading" element={<ReadingDrill />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </Router>
    </AppProvider>
  );
};

export default App;