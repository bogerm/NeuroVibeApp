import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BrainCircuit, BookOpen, User, Layers } from 'lucide-react';
import { useStore } from '../store';

const Navbar: React.FC = () => {
  const location = useLocation();
  const { profile } = useStore();

  const isActive = (path: string) => location.pathname === path;
  
  const linkClass = (path: string) => `
    flex flex-col items-center justify-center w-full h-full p-2 transition-colors duration-200
    ${isActive(path) ? 'text-accent-500 bg-white/5' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}
  `;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#0f172a] border-t border-slate-800 md:top-0 md:bottom-auto md:border-b md:border-t-0">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="hidden md:flex items-center space-x-2 font-bold text-xl text-white">
            <BrainCircuit className="w-8 h-8 text-accent-500" />
            <span>NeuroVibe</span>
          </Link>

          <div className="flex w-full md:w-auto justify-around md:space-x-8">
            <Link to={profile ? "/palace" : "/"} className={linkClass('/palace')}>
              <Layers className="w-6 h-6 mb-1" />
              <span className="text-xs">Palace</span>
            </Link>
            
            <Link to={profile ? "/reading" : "/"} className={linkClass('/reading')}>
              <BookOpen className="w-6 h-6 mb-1" />
              <span className="text-xs">Reading</span>
            </Link>

            <Link to="/profile" className={linkClass('/profile')}>
              <User className="w-6 h-6 mb-1" />
              <span className="text-xs">Profile</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;