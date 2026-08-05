
import React from 'react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider: 'gemini' | 'openai' | 'docling';
  setProvider: (provider: 'gemini' | 'openai' | 'docling') => void;
  geminiModel: string;
  setGeminiModel: (model: string) => void;
  geminiKey: string;
  setGeminiKey: (key: string) => void;
  cleanEndpoint: string;
  setCleanEndpoint: (endpoint: string) => void;
  openaiModel: string;
  setOpenaiModel: (model: string) => void;
  openaiKey: string;
  setOpenaiKey: (key: string) => void;
  doclingEndpoint: string;
  setDoclingEndpoint: (endpoint: string) => void;
}

const GEMINI_MODELS = [
  { id: 'gemini-3-flash-preview', name: 'Gemini 3 Flash', desc: 'Fast & Efficient' },
  { id: 'gemini-3-pro-preview', name: 'Gemini 3 Pro', desc: 'Maximum Reasoning' },
  { id: 'gemini-flash-lite-latest', name: 'Gemini Flash Lite', desc: 'Lightweight & Cost-effective' },
];

const OPENAI_MODELS = [
  { id: 'gpt-5.5', name: 'GPT-5.5', desc: 'Frontier Professional Work' },
  { id: 'gpt-5.2', name: 'GPT-5.2', desc: 'Next-Gen Intelligence' },
  { id: 'gpt-5-nano', name: 'GPT-5 Nano', desc: 'Next-Gen Edge Efficiency' },
  { id: 'gpt-4o', name: 'GPT-4o', desc: 'Flagship Multimodal Model' },
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', desc: 'Fast & Affordable' },
];

const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  provider,
  setProvider,
  geminiModel,
  setGeminiModel,
  geminiKey,
  setGeminiKey,
  cleanEndpoint,
  setCleanEndpoint,
  openaiModel,
  setOpenaiModel,
  openaiKey,
  setOpenaiKey,
  doclingEndpoint,
  setDoclingEndpoint
}) => {
  if (!isOpen) return null;

  const activeModels = provider === 'gemini' ? GEMINI_MODELS : (provider === 'openai' ? OPENAI_MODELS : []);
  const currentModel = provider === 'gemini' ? geminiModel : openaiModel;
  const setModel = provider === 'gemini' ? setGeminiModel : setOpenaiModel;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <i className="fa-solid fa-sliders text-indigo-500"></i>
            AI Configuration
          </h3>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">
              Choose Provider
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setProvider('gemini')}
                className={`p-3 rounded-2xl border-2 transition-all text-left flex flex-col gap-1 ${
                  provider === 'gemini' 
                    ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20' 
                    : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-[10px]">
                  <i className="fa-solid fa-g"></i>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-xs">Gemini</div>
              </button>

              <button
                onClick={() => setProvider('openai')}
                className={`p-3 rounded-2xl border-2 transition-all text-left flex flex-col gap-1 ${
                  provider === 'openai' 
                    ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20' 
                    : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-emerald-600 flex items-center justify-center text-white text-[10px]">
                  <i className="fa-solid fa-o"></i>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-xs">OpenAI</div>
              </button>

              <button
                onClick={() => setProvider('docling')}
                className={`p-3 rounded-2xl border-2 transition-all text-left flex flex-col gap-1 ${
                  provider === 'docling' 
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-900/20' 
                    : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-amber-600 flex items-center justify-center text-white text-[10px]">
                  <i className="fa-solid fa-robot"></i>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-xs">Docling</div>
              </button>
            </div>
          </div>

          {provider !== 'docling' && (
            <div>
              <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">
                Select Model
              </label>
              <div className="space-y-2">
                {activeModels.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setModel(m.id)}
                    className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all ${
                      currentModel === m.id
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 ring-1 ring-indigo-500'
                        : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="text-left">
                      <div className={`font-bold text-sm ${currentModel === m.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-200'}`}>
                        {m.name}
                      </div>
                      <div className="text-[10px] text-slate-500">{m.desc}</div>
                    </div>
                    {currentModel === m.id && (
                      <i className="fa-solid fa-circle-check text-indigo-500"></i>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {provider === 'gemini' && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">
                Gemini API Key
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder="AIza..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all dark:text-white font-mono text-sm"
                />
                <div className="absolute right-3 top-3 text-slate-400">
                  <i className="fa-solid fa-key"></i>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-slate-500 italic">
                Your key is stored locally in your browser.
              </p>
            </div>
          )}

          {provider === 'openai' && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">
                OpenAI API Key
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={openaiKey}
                  onChange={(e) => setOpenaiKey(e.target.value)}
                  placeholder="sk-..."
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all dark:text-white font-mono text-sm"
                />
                <div className="absolute right-3 top-3 text-slate-400">
                  <i className="fa-solid fa-key"></i>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-slate-500 italic">
                Your key is stored locally in your browser.
              </p>
            </div>
          )}

          {provider === 'docling' && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">
                Docling API Endpoint
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={doclingEndpoint}
                  onChange={(e) => setDoclingEndpoint(e.target.value)}
                  placeholder="http://localhost:8000/convert"
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all dark:text-white font-mono text-sm"
                />
                <div className="absolute right-3 top-3 text-slate-400">
                  <i className="fa-solid fa-link"></i>
                </div>
              </div>
              <p className="mt-2 text-[10px] text-slate-500 italic">
                Provide the URL to your Docling conversion service.
              </p>
            </div>
          )}

          <div className="animate-in slide-in-from-top-2 duration-300">
            <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3 block">
              No‑LLM Clean Endpoint
            </label>
            <div className="relative">
              <input
                type="text"
                value={cleanEndpoint}
                onChange={(e) => setCleanEndpoint(e.target.value)}
                placeholder="http://localhost:8001/clean"
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all dark:text-white font-mono text-sm"
              />
              <div className="absolute right-3 top-3 text-slate-400">
                <i className="fa-solid fa-link"></i>
              </div>
            </div>
            <p className="mt-2 text-[10px] text-slate-500 italic">
              Used by the local cleaning service (no LLMs).
            </p>
          </div>
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold text-sm hover:opacity-90 transition-all active:scale-95"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
