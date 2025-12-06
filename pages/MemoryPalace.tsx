import React, { useState } from 'react';
import { useStore } from '../store';
import { useGemini } from '../hooks/useGemini';
import { Layers, MapPin, Loader2, Plus, Wand2, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

const MemoryPalace: React.FC = () => {
  const { profile, addPalace, palaces, updateStationImage } = useStore();
  const { createPalace, createStationImage, isLoading: isGlobalLoading, error } = useGemini();
  const [topic, setTopic] = useState('');
  const [activePalaceId, setActivePalaceId] = useState<string | null>(null);
  
  // Local state for image generation
  const [generatingStationId, setGeneratingStationId] = useState<number | null>(null);
  const [selectedSize, setSelectedSize] = useState<'1K' | '2K' | '4K'>('1K');

  if (!profile) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center">
        <Layers className="w-16 h-16 text-slate-600 mb-4" />
        <h2 className="text-xl font-bold mb-2">Profile Required</h2>
        <p className="text-slate-400 mb-4">You need a cognitive profile to generate memory palaces.</p>
        <Link to="/" className="text-accent-500 hover:underline">Go to Onboarding</Link>
      </div>
    );
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) return;

    const newPalace = await createPalace(topic, profile);
    if (newPalace) {
      addPalace(newPalace);
      setActivePalaceId(newPalace.id);
      setTopic('');
    }
  };

  const handleGenerateImage = async (stationId: number, imagery: string) => {
    if (!activePalaceId) return;
    setGeneratingStationId(stationId);
    
    const base64Image = await createStationImage(imagery, selectedSize);
    
    if (base64Image) {
      updateStationImage(activePalaceId, stationId, base64Image);
    }
    setGeneratingStationId(null);
  };

  const activePalace = palaces.find(p => p.id === activePalaceId) || palaces[0];

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Memory Palace</h1>
          <p className="text-slate-400">Transform topics into vivid mental spatial journeys.</p>
        </div>
      </header>

      {/* Generator Form */}
      <section className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 md:p-6">
        <form onSubmit={handleGenerate} className="flex flex-col md:flex-row gap-4">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="What do you want to memorize? (e.g., The Periodic Table, 19th Century Poets)"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-accent-500 outline-none"
            disabled={isGlobalLoading}
          />
          <button
            type="submit"
            disabled={isGlobalLoading || !topic}
            className="bg-accent-600 hover:bg-accent-500 disabled:opacity-50 text-white font-bold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {isGlobalLoading ? <Loader2 className="animate-spin w-5 h-5" /> : <Plus className="w-5 h-5" />}
            Generate Palace
          </button>
        </form>
        {error && <p className="mt-2 text-red-400 text-sm">{error}</p>}
      </section>

      {/* Palace Display */}
      {activePalace ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <h2 className="text-xl font-semibold text-accent-400">{activePalace.topic}</h2>
            <div className="text-xs text-slate-500">
              Generated {new Date(activePalace.createdAt).toLocaleDateString()}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activePalace.stations.map((station, index) => (
              <div key={index} className="group relative bg-slate-800 border border-slate-700 hover:border-accent-500/50 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-accent-500/10 flex flex-col">
                <div className="absolute top-0 left-0 bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded-br-lg text-xs font-mono text-slate-400 border-r border-b border-slate-700 z-10">
                  Station {index + 1}
                </div>
                
                {/* Image Section */}
                <div className="w-full aspect-video bg-slate-900 border-b border-slate-700 relative overflow-hidden">
                  {station.imageUrl ? (
                    <img src={station.imageUrl} alt={station.imagery} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-4">
                      {generatingStationId === station.id ? (
                        <div className="flex flex-col items-center text-accent-400">
                          <Loader2 className="w-8 h-8 animate-spin mb-2" />
                          <span className="text-xs">Visualizing...</span>
                        </div>
                      ) : (
                        <div className="text-center w-full">
                          <div className="mb-3">
                            <ImageIcon className="w-8 h-8 text-slate-700 mx-auto" />
                          </div>
                          <div className="flex items-center justify-center gap-2">
                             <select 
                                value={selectedSize}
                                onChange={(e) => setSelectedSize(e.target.value as any)}
                                className="bg-slate-800 border border-slate-600 text-xs text-slate-300 rounded px-2 py-1 outline-none focus:border-accent-500"
                              >
                                <option value="1K">1K</option>
                                <option value="2K">2K</option>
                                <option value="4K">4K</option>
                              </select>
                              <button 
                                onClick={() => handleGenerateImage(station.id, station.imagery)}
                                className="bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs py-1 px-3 rounded flex items-center gap-1 transition-colors"
                              >
                                <Wand2 className="w-3 h-3" />
                                Visualize
                              </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-4 flex-1">
                  <div>
                    <div className="flex items-center gap-2 text-slate-300 mb-1 text-sm font-medium">
                      <MapPin className="w-4 h-4 text-accent-500" />
                      Location
                    </div>
                    <p className="text-white text-lg font-medium">{station.location}</p>
                  </div>
                  
                  <div className="h-px bg-slate-700/50" />

                  <div>
                    <div className="text-slate-300 mb-1 text-sm font-medium">Visualization</div>
                    <p className="text-indigo-200 italic leading-relaxed text-sm">{station.imagery}</p>
                  </div>

                  <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/50 mt-auto">
                    <span className="text-xs uppercase tracking-wider text-slate-500 block mb-1">Memorizing</span>
                    <p className="text-sm text-slate-200 font-semibold">{station.association}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-800/20 rounded-xl border border-dashed border-slate-700">
          <Layers className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">No memory palaces yet. Generate one above!</p>
        </div>
      )}

      {/* History List */}
      {palaces.length > 1 && (
        <div className="pt-8 border-t border-slate-800">
          <h3 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">Previous Palaces</h3>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {palaces.map(p => (
              <button
                key={p.id}
                onClick={() => setActivePalaceId(p.id)}
                className={`flex-shrink-0 px-4 py-2 rounded-lg border text-sm transition-colors ${
                  activePalaceId === p.id 
                    ? 'bg-accent-500/10 border-accent-500 text-accent-400' 
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                {p.topic}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MemoryPalace;