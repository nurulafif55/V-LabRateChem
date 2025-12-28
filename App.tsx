
import React, { useState, useEffect, useRef } from 'react';
import { 
  BeakerIcon, 
  PlayIcon, 
  ArrowPathIcon, 
  ChartBarIcon, 
  BeakerIcon as LabIcon,
  AcademicCapIcon,
  SunIcon,
  MoonIcon,
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  TableCellsIcon
} from '@heroicons/react/24/outline';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { ExperimentParams, RibbonSize, SimulationState } from './types';
import LabVisuals from './components/LabVisuals';
import ControlSidebar from './components/ControlSidebar';
import { GoogleGenAI } from "@google/genai";

const App: React.FC = () => {
  const [params, setParams] = useState<ExperimentParams>({
    concentration: 2.0,
    temperature: 25,
    ribbonSize: RibbonSize.SEDANG
  });

  const [state, setState] = useState<SimulationState>({
    isRunning: false,
    isComplete: false,
    currentVolume: 0,
    data: [],
    elapsedTime: 0
  });

  const [isDarkMode, setIsDarkMode] = useState(true);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Chat state
  const [userQuestion, setUserQuestion] = useState('');
  const [chatAnswer, setChatAnswer] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  
  const timerRef = useRef<number | null>(null);

  const calculateMaxVolume = (p: ExperimentParams) => {
    return 40 + (p.concentration - 1) * 5; 
  };

  const getRateConstant = (p: ExperimentParams) => {
    const baseK = 0.08;
    const tempEffect = Math.pow(1.1, (p.temperature - 25) / 10);
    const concEffect = Math.pow(p.concentration / 2.0, 1.2);
    const surfaceAreaEffect = 4 - p.ribbonSize;
    return baseK * tempEffect * concEffect * surfaceAreaEffect;
  };

  const handleStart = () => {
    if (state.isRunning) return;
    
    setState(prev => ({
      ...prev,
      isRunning: true,
      isComplete: false,
      currentVolume: 0,
      data: [{ time: 0, volume: 0 }],
      elapsedTime: 0
    }));

    const k = getRateConstant(params);
    const maxV = calculateMaxVolume(params);
    let time = 0;

    timerRef.current = window.setInterval(() => {
      time += 1.0; 
      const v = maxV * (1 - Math.exp(-k * time));
      
      setState(prev => {
        const newData = [...prev.data, { time: Math.round(time), volume: Math.round(v * 10) / 10 }];
        
        if (v >= maxV * 0.98 || time >= 30) {
          if (timerRef.current) clearInterval(timerRef.current);
          return {
            ...prev,
            isRunning: false,
            isComplete: true,
            currentVolume: Math.round(v * 10) / 10,
            data: newData,
            elapsedTime: time
          };
        }

        return {
          ...prev,
          currentVolume: Math.round(v * 10) / 10,
          data: newData,
          elapsedTime: time
        };
      });
    }, 1000);
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setState({
      isRunning: false,
      isComplete: false,
      currentVolume: 0,
      data: [],
      elapsedTime: 0
    });
    setAiAnalysis('');
    setChatAnswer('');
    setUserQuestion('');
  };

  const generateAIAnalysis = async () => {
    if (!state.isComplete) return;
    setIsAnalyzing(true);
    try {
      // Use new GoogleGenAI instance right before making an API call as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Berikan analisis singkat (maksimal 2 kalimat) dalam Bahasa Indonesia untuk eksperimen laju reaksi Mg + HCl ini:
      Konsentrasi: ${params.concentration}M, Suhu: ${params.temperature}°C, Volume H₂: ${state.currentVolume}mL, Waktu: ${state.elapsedTime} detik.
      Jelaskan kaitan parameter tersebut dengan teori tumbukan. 
      PENTING: Gunakan notasi LaTeX profesional untuk rumus kimia, misalnya $\\text{H}_2$, $\\text{Mg}$, atau $\\text{HCl}$.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setAiAnalysis(response.text || "Analisis tidak tersedia.");
    } catch (error) {
      setAiAnalysis("Terjadi kesalahan saat memproses analisis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAskAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuestion.trim()) return;
    setIsChatting(true);
    try {
      // Use new GoogleGenAI instance right before making an API call as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Konteks: Eksperimen laju reaksi Mg + HCl (Conc: ${params.concentration}M, Temp: ${params.temperature}C).
      Pertanyaan User: ${userQuestion}
      Jawablah dengan bahasa yang ramah untuk siswa SMA. 
      PENTING: Gunakan notasi LaTeX profesional untuk setiap rumus kimia yang disebutkan (seperti $\\text{H}_2$, $\\text{Mg}$, $\\text{HCl}$) agar tampilan lebih ilmiah dan profesional.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });
      setChatAnswer(response.text || "AI tidak bisa menjawab saat ini.");
    } catch (error) {
      setChatAnswer("Gagal mendapatkan jawaban dari AI.");
    } finally {
      setIsChatting(false);
    }
  };

  useEffect(() => {
    if (state.isComplete) {
      generateAIAnalysis();
    }
  }, [state.isComplete]);

  return (
    <div className={`min-h-screen transition-colors duration-500 flex flex-col ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <div className="fixed inset-0 pointer-events-none opacity-20">
        {[...Array(50)].map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white animate-pulse" style={{ width: Math.random() * 3 + 'px', height: Math.random() * 3 + 'px', top: Math.random() * 100 + '%', left: Math.random() * 100 + '%', animationDelay: Math.random() * 5 + 's' }} />
        ))}
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8 flex-grow">
        <header className={`flex flex-col md:flex-row items-center justify-between mb-10 border p-6 rounded-3xl shadow-2xl backdrop-blur-md transition-all duration-500 ${isDarkMode ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200 shadow-slate-200/50'}`}>
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-500/30">
              <LabIcon className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black font-orbitron tracking-tighter bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                V-LAB RATE CHEM
              </h1>
              <p className="text-slate-400 font-medium tracking-widest text-xs uppercase italic">Virtual Reaction Rate Laboratory</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-3 rounded-xl transition-all border ${isDarkMode ? 'bg-white/10 hover:bg-white/20 border-white/10' : 'bg-slate-100 hover:bg-slate-200 border-slate-200'}`}>
              {isDarkMode ? <SunIcon className="w-5 h-5 text-yellow-400" /> : <MoonIcon className="w-5 h-5 text-indigo-600" />}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-3">
            <ControlSidebar params={params} setParams={setParams} disabled={state.isRunning} isDarkMode={isDarkMode} />
          </div>

          <div className="lg:col-span-9 space-y-8">
            <div className={`relative p-8 rounded-3xl border transition-all duration-500 shadow-2xl overflow-hidden ${isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200 shadow-slate-200/50'}`}>
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <BeakerIcon className="w-6 h-6 text-indigo-500" />
                  Stasiun Eksperimen
                </h2>
                <div className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase border ${state.isRunning ? 'bg-green-500/10 border-green-500 text-green-500' : state.isComplete ? 'bg-blue-500/10 border-blue-500 text-blue-500' : 'bg-slate-500/10 border-slate-500 text-slate-500'}`}>
                  {state.isRunning ? 'Running' : state.isComplete ? 'Completed' : 'Standby'}
                </div>
              </div>

              <LabVisuals state={state} params={params} isDarkMode={isDarkMode} />

              <div className="flex flex-wrap items-center justify-center gap-4 mt-12 border-t border-white/5 pt-8">
                <button onClick={handleStart} disabled={state.isRunning || state.isComplete} className="group relative flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl shadow-xl shadow-indigo-600/20 transition-all active:scale-95">
                  <PlayIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  Mulai Reaksi
                </button>
                <button onClick={handleReset} className={`flex items-center gap-2 px-8 py-4 font-bold rounded-2xl border transition-all active:scale-95 shadow-xl ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-white border-white/10' : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200'}`}>
                  <ArrowPathIcon className="w-5 h-5" />
                  Reset
                </button>
              </div>
            </div>

            {(state.isComplete || state.isRunning) && (
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="space-y-8">
                   {/* Data Table */}
                  <div className={`p-8 rounded-3xl border shadow-xl transition-all duration-500 ${isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-2 mb-6">
                      <TableCellsIcon className="w-6 h-6 text-cyan-500" />
                      <h3 className="text-lg font-bold">Data Hasil Pengamatan</h3>
                    </div>
                    <div className="max-h-64 overflow-y-auto rounded-xl border border-white/5">
                      <table className="w-full text-sm text-left">
                        <thead className={`sticky top-0 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                          <tr>
                            <th className="px-4 py-3 font-bold uppercase tracking-wider">Waktu (s)</th>
                            <th className="px-4 py-3 font-bold uppercase tracking-wider">Volume H₂ (mL)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {state.data.map((row, i) => (
                            <tr key={i} className={isDarkMode ? 'hover:bg-white/5' : 'hover:bg-slate-50'}>
                              <td className="px-4 py-2 font-medium">{row.time}</td>
                              <td className="px-4 py-2 font-black text-indigo-500">{row.volume}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Chart Card */}
                  <div className={`p-8 rounded-3xl border shadow-xl transition-all duration-500 ${isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-2 mb-6">
                      <ChartBarIcon className="w-6 h-6 text-purple-500" />
                      <h3 className="text-lg font-bold">Kinetika Pembentukan H₂</h3>
                    </div>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={state.data}>
                          <defs>
                            <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? "#1e293b" : "#e2e8f0"} vertical={true} />
                          <XAxis dataKey="time" stroke={isDarkMode ? "#94a3b8" : "#64748b"} fontSize={12} tickLine={false} axisLine={false} />
                          <YAxis stroke={isDarkMode ? "#94a3b8" : "#64748b"} fontSize={12} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: isDarkMode ? '#0f172a' : '#fff', 
                              borderRadius: '12px', 
                              border: isDarkMode ? '1px solid #334155' : '1px solid #e2e8f0',
                              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                            }} 
                          />
                          <Area 
                            type="monotone" 
                            dataKey="volume" 
                            stroke="#6366f1" 
                            strokeWidth={3} 
                            fillOpacity={1} 
                            fill="url(#colorVol)" 
                            isAnimationActive={false} 
                            activeDot={{ r: 6, strokeWidth: 0, fill: '#6366f1' }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>

                <div className="space-y-8">
                   {/* AI Analysis Card */}
                  <div className={`p-8 rounded-3xl border shadow-xl flex flex-col gap-4 transition-all duration-500 ${isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-2">
                      <AcademicCapIcon className="w-6 h-6 text-pink-500" />
                      <h3 className="text-lg font-bold">Analisis Cerdas AI</h3>
                    </div>
                    <div className={`p-4 rounded-xl border transition-all duration-500 ${isDarkMode ? 'bg-white/5 border-white/10 text-slate-300' : 'bg-indigo-50 border-indigo-100 text-indigo-900'}`}>
                      {isAnalyzing ? (
                        <div className="animate-pulse space-y-2">
                          <div className="h-3 bg-indigo-500/20 rounded w-3/4"></div>
                          <div className="h-3 bg-indigo-500/20 rounded w-5/6"></div>
                        </div>
                      ) : (
                        /* Use children prop explicitly to fix potential TypeScript JSX children validation errors */
                        <ReactMarkdown 
                          remarkPlugins={[remarkMath]} 
                          rehypePlugins={[rehypeKatex]}
                          className="prose-ai"
                          children={aiAnalysis || "Analisis akan muncul setelah eksperimen selesai."}
                        />
                      )}
                    </div>
                  </div>

                  {/* AI Chat Area */}
                  <div className={`p-8 rounded-3xl border shadow-xl flex flex-col gap-4 transition-all duration-500 ${isDarkMode ? 'bg-slate-900/50 border-white/10' : 'bg-white border-slate-200'}`}>
                    <div className="flex items-center gap-2">
                      <ChatBubbleLeftRightIcon className="w-6 h-6 text-indigo-500" />
                      <h3 className="text-lg font-bold">Tanya Asisten Lab</h3>
                    </div>
                    <p className="text-xs text-slate-500">Ajukan pertanyaan seputar eksperimen laju reaksi ini.</p>
                    
                    <form onSubmit={handleAskAI} className="flex gap-2">
                      <input 
                        type="text" 
                        value={userQuestion} 
                        onChange={(e) => setUserQuestion(e.target.value)}
                        placeholder="Kenapa reaksi melambat di akhir?"
                        className={`flex-grow px-4 py-2 rounded-xl text-sm border focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all ${isDarkMode ? 'bg-slate-800 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-800'}`}
                      />
                      <button type="submit" disabled={isChatting || !userQuestion.trim()} className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 disabled:opacity-50 transition-all shadow-lg shadow-indigo-600/20">
                        <PaperAirplaneIcon className="w-5 h-5" />
                      </button>
                    </form>

                    {chatAnswer && (
                      <div className={`p-4 rounded-xl text-sm border animate-in fade-in slide-in-from-top-2 transition-all duration-500 ${isDarkMode ? 'bg-indigo-900/20 border-indigo-500/30 text-slate-200' : 'bg-indigo-50 border-indigo-200 text-slate-700 shadow-sm'}`}>
                        <span className="font-bold text-indigo-500 block mb-1">AI Lab:</span>
                        {isChatting ? (
                           <div className="animate-pulse flex space-x-2 py-2">
                            <div className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce"></div>
                            <div className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce delay-75"></div>
                            <div className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce delay-150"></div>
                           </div>
                        ) : (
                          /* Use children prop explicitly to fix potential TypeScript JSX children validation errors */
                          <ReactMarkdown 
                            remarkPlugins={[remarkMath]} 
                            rehypePlugins={[rehypeKatex]}
                            className="prose-ai"
                            children={chatAnswer}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Brand Footer - Unified Branding with Dark/Light Support */}
      <footer className={`mt-auto border-t py-12 px-6 transition-all duration-500 ${isDarkMode ? 'bg-slate-900 border-white/5 text-slate-300' : 'bg-white border-slate-200 text-slate-800 shadow-inner'}`}>
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-4">
            <img 
              src="https://blogger.googleusercontent.com/img/a/AVvXsEgajGPsZocghSO34zbKsTjc0Y43OKCjgQZi9QMXMUrH-SpZmvClPrsL-uQF_wArpidoaeHt4E80MrcDchZhNX6LAWTIzDEh26-BwwjH4VlBJsywvaZsMNxR2L8LwzQU-mLkwtrGVteVdmJypEld0FdQnniHpQfCTjUH_EZFqu1Cx7M1EMg_b5Hv8XYM3u01" 
              alt="UM Logo" 
              className={`w-16 h-16 object-contain transition-all duration-500 ${isDarkMode ? 'brightness-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.2)]' : ''}`}
            />
            <div className="flex flex-col">
              <span className={`text-xl font-bold tracking-tight transition-colors duration-500 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Universitas Negeri Malang</span>
              <span className={`text-[10px] font-bold tracking-[0.2em] uppercase transition-colors duration-500 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Excellence in Learning Innovation</span>
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end text-center md:text-right gap-1">
            <h4 className={`text-lg font-black tracking-widest uppercase transition-colors duration-500 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>Laboratorium Virtual Laju Reaksi SMA</h4>
            <p className={`text-xs italic transition-colors duration-500 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} max-w-md`}>Mendukung Pembelajaran Kimia Abad 21 yang Adaptif & Interaktif melalui Teknologi AI.</p>
            <div className="mt-4 flex flex-wrap items-center justify-center md:justify-end gap-3">
              <span className="text-xs font-medium text-slate-400">© 2025</span>
              <div className={`w-1.5 h-1.5 rounded-full transition-colors duration-500 ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'}`}></div>
              <div className={`px-4 py-1.5 rounded-lg border transition-all duration-500 ${isDarkMode ? 'bg-indigo-500/10 border-indigo-500/20 shadow-none' : 'bg-indigo-50 border-indigo-100 shadow-sm'}`}>
                <span className={`text-xs font-bold tracking-wider transition-colors duration-500 ${isDarkMode ? 'text-indigo-400' : 'text-indigo-700'}`}>NURUL AFIFAH – UM CHEMISTRY</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
