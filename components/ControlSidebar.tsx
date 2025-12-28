
import React from 'react';
import { ExperimentParams, RibbonSize } from '../types';
import { BeakerIcon, FireIcon, ArrowsPointingOutIcon } from '@heroicons/react/24/solid';

interface ControlSidebarProps {
  params: ExperimentParams;
  setParams: React.Dispatch<React.SetStateAction<ExperimentParams>>;
  disabled: boolean;
  isDarkMode: boolean;
}

const ControlSidebar: React.FC<ControlSidebarProps> = ({ params, setParams, disabled, isDarkMode }) => {
  return (
    <div className={`p-8 rounded-3xl border transition-all h-full flex flex-col gap-8 shadow-2xl ${isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200'}`}>
      <h2 className="text-xl font-bold font-orbitron flex items-center gap-2 mb-2">
        <span className="text-indigo-500">🎛️</span> Kontrol Lab
      </h2>

      {/* Concentration */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-400 tracking-widest flex items-center gap-2">
            <BeakerIcon className="w-4 h-4 text-cyan-500" /> Konsentrasi HCl
          </label>
          <span className="text-lg font-black text-cyan-500 font-orbitron">{params.concentration.toFixed(1)} M</span>
        </div>
        <input 
          type="range" 
          min="1" 
          max="5" 
          step="0.5"
          value={params.concentration}
          disabled={disabled}
          onChange={(e) => setParams(prev => ({ ...prev, concentration: parseFloat(e.target.value) }))}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
        />
        <p className="text-[10px] text-slate-500 font-medium">Semakin tinggi konsentrasi, semakin banyak partikel HCl yang tersedia untuk bertumbukan.</p>
      </div>

      {/* Temperature */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-400 tracking-widest flex items-center gap-2">
            <FireIcon className="w-4 h-4 text-orange-500" /> Suhu Larutan
          </label>
          <span className="text-lg font-black text-orange-500 font-orbitron">{params.temperature}°C</span>
        </div>
        <input 
          type="range" 
          min="10" 
          max="80" 
          step="5"
          value={params.temperature}
          disabled={disabled}
          onChange={(e) => setParams(prev => ({ ...prev, temperature: parseInt(e.target.value) }))}
          className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
        />
        <p className="text-[10px] text-slate-500 font-medium">Suhu tinggi meningkatkan energi kinetik partikel, menyebabkan tumbukan lebih sering dan efektif.</p>
      </div>

      {/* Ribbon Size */}
      <div className="space-y-4">
        <label className="text-sm font-bold text-slate-400 tracking-widest flex items-center gap-2">
          <ArrowsPointingOutIcon className="w-4 h-4 text-purple-500" /> Luas Permukaan Mg
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: RibbonSize.KECIL, label: 'Kecil', color: 'bg-purple-500' },
            { id: RibbonSize.SEDANG, label: 'Sedang', color: 'bg-indigo-500' },
            { id: RibbonSize.BESAR, label: 'Besar', color: 'bg-slate-700' }
          ].map(item => (
            <button
              key={item.id}
              disabled={disabled}
              onClick={() => setParams(prev => ({ ...prev, ribbonSize: item.id }))}
              className={`py-3 rounded-xl text-xs font-bold transition-all border-2 ${
                params.ribbonSize === item.id 
                  ? `border-${item.color.split('-')[1]}-500 ${item.color} text-white shadow-lg` 
                  : 'border-white/5 bg-white/5 text-slate-500 hover:bg-white/10'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 font-medium">Ukuran pita Mg yang lebih kecil memberikan luas permukaan yang lebih besar untuk reaksi.</p>
      </div>

      <div className="mt-auto pt-6 border-t border-white/5">
        <div className={`p-4 rounded-2xl ${isDarkMode ? 'bg-indigo-500/10' : 'bg-indigo-50'} border border-indigo-500/20`}>
          <p className="text-[11px] text-indigo-400 font-bold uppercase tracking-widest mb-1">Teori Tumbukan</p>
          <p className="text-[10px] text-slate-500 leading-tight italic">
            "Laju reaksi dipengaruhi oleh frekuensi dan energi tumbukan antar molekul reaktan."
          </p>
        </div>
      </div>
    </div>
  );
};

export default ControlSidebar;
