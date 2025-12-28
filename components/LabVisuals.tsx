
import React from 'react';
import { SimulationState, ExperimentParams, RibbonSize } from '../types';

interface LabVisualsProps {
  state: SimulationState;
  params: ExperimentParams;
  isDarkMode: boolean;
}

const LabVisuals: React.FC<LabVisualsProps> = ({ state, params, isDarkMode }) => {
  const getRibbonWidth = () => {
    switch (params.ribbonSize) {
      case RibbonSize.KECIL: return 'w-4 h-12';
      case RibbonSize.SEDANG: return 'w-6 h-16';
      case RibbonSize.BESAR: return 'w-8 h-20';
    }
  };

  const getBubbleCount = () => {
    if (!state.isRunning) return 0;
    // Higher rate = more bubbles
    return Math.floor(params.concentration * (params.temperature / 10));
  };

  return (
    <div className="flex flex-col md:flex-row items-end justify-center gap-16 md:gap-32 py-10 min-h-[450px]">
      
      {/* Reaction Vessel (Erlenmeyer Approximation) */}
      <div className="relative group flex flex-col items-center">
        <span className="mb-6 text-sm font-bold text-slate-500 tracking-widest">Reaktor (HCl)</span>
        
        <div className={`relative w-40 h-56 border-x-4 border-b-4 rounded-b-3xl transition-all ${isDarkMode ? 'border-white/20 bg-slate-800/20' : 'border-slate-300 bg-slate-100'}`}>
          <div className="absolute top-0 left-0 w-full h-8 border-b border-white/10"></div>
          
          {/* Liquid Level */}
          <div 
            className={`absolute bottom-0 left-0 w-full transition-all duration-1000 bg-gradient-to-t from-indigo-500/40 to-cyan-400/30 ${state.isRunning ? 'animate-pulse' : ''}`}
            style={{ height: '70%' }}
          >
            {/* Mg Ribbon */}
            {!state.isComplete && (
              <div 
                className={`absolute left-1/2 -translate-x-1/2 bottom-4 bg-gradient-to-b from-slate-200 to-slate-400 rounded-sm shadow-lg transition-all duration-1000 ${getRibbonWidth()}`}
                style={{ 
                  opacity: state.isRunning ? 1 - (state.currentVolume / (40 + (params.concentration - 1) * 5)) : 1,
                  transform: `translateX(-50%) scale(${state.isRunning ? 1 - (state.currentVolume / 100) : 1})`
                }}
              ></div>
            )}

            {/* Bubbles */}
            {state.isRunning && [...Array(getBubbleCount())].map((_, i) => (
              <div 
                key={i}
                className="bubble absolute bottom-2 rounded-full bg-white/60 blur-[1px]"
                style={{
                  width: Math.random() * 8 + 4 + 'px',
                  height: Math.random() * 8 + 4 + 'px',
                  left: Math.random() * 80 + 10 + '%',
                  animationDuration: Math.random() * 1 + 0.5 + 's',
                  animationDelay: Math.random() * 2 + 's'
                }}
              />
            ))}
          </div>
        </div>
        
        {/* Thermometer Overlay */}
        <div className={`absolute -right-12 top-1/2 -translate-y-1/2 w-8 h-32 rounded-full border p-1 ${isDarkMode ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-200'}`}>
          <div className="h-full w-full bg-slate-800 rounded-full relative overflow-hidden">
            <div 
              className="absolute bottom-0 w-full bg-gradient-to-t from-red-600 to-orange-400 transition-all duration-500"
              style={{ height: `${(params.temperature / 100) * 100}%` }}
            ></div>
          </div>
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-red-500 whitespace-nowrap">
            {params.temperature}°C
          </div>
        </div>
      </div>

      {/* Connection Tube */}
      <div className="hidden md:block absolute bottom-[220px] left-1/2 -translate-x-1/2 w-[180px] h-3 border-t-2 border-slate-500/30"></div>

      {/* Measuring Cylinder */}
      <div className="relative flex flex-col items-center">
        <span className="mb-6 text-sm font-bold text-slate-500 tracking-widest">Penampung H₂</span>
        
        <div className={`relative w-24 h-72 border-4 rounded-t-lg transition-all ${isDarkMode ? 'border-white/20 bg-slate-800/20' : 'border-slate-300 bg-slate-100'}`}>
          {/* Graduation Marks */}
          <div className="absolute inset-0 flex flex-col justify-between py-2 pointer-events-none opacity-30">
            {[50, 40, 30, 20, 10, 0].map(val => (
              <div key={val} className="flex items-center gap-2">
                <div className="w-4 h-[1px] bg-slate-400"></div>
                <span className="text-[10px] font-bold">{val}</span>
              </div>
            ))}
          </div>

          {/* Gas Collection - Filling from bottom to top as requested */}
          <div 
            className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-yellow-400/20 to-transparent transition-all duration-300 flex items-center justify-center overflow-hidden"
            style={{ height: `${(state.currentVolume / 50) * 100}%` }}
          >
             <div className="text-xl font-black text-yellow-500/40 font-orbitron">H₂</div>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center">
          <div className="text-3xl font-black font-orbitron text-indigo-500">{state.currentVolume.toFixed(1)}</div>
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">mL</div>
        </div>
      </div>
    </div>
  );
};

export default LabVisuals;
