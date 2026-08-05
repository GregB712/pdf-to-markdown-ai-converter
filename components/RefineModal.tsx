import React from 'react';

interface RefineModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  provider: 'gemini' | 'openai' | 'local';
  setProvider: (provider: 'gemini' | 'openai' | 'local') => void;
  geminiModel: string;
  setGeminiModel: (model: string) => void;
  openaiModel: string;
  setOpenaiModel: (model: string) => void;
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

const RefineModal: React.FC<RefineModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  provider,
  setProvider,
  geminiModel,
  setGeminiModel,
  openaiModel,
  setOpenaiModel
}) => {
  if (!isOpen) return null;

  const activeModels = provider === 'gemini' ? GEMINI_MODELS : OPENAI_MODELS;
  const currentModel = provider === 'gemini' ? geminiModel : openaiModel;
  const setModel = provider === 'gemini' ? setGeminiModel : setOpenaiModel;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <i className="fa-solid fa-filter text-amber-500"></i>
            Keep Important Sections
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
            <div className="grid grid-cols-2 gap-2">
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
            </div>
            <div className="grid grid-cols-1 gap-2 mt-2">
              <button
                onClick={() => setProvider('local')}
                className={`p-3 rounded-2xl border-2 transition-all text-left flex flex-col gap-1 ${
                  provider === 'local' 
                    ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-900/20' 
                    : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700'
                }`}
              >
                <div className="w-6 h-6 rounded-lg bg-amber-600 flex items-center justify-center text-white text-[10px]">
                  <i className="fa-solid fa-broom"></i>
                </div>
                <div className="font-bold text-slate-900 dark:text-white text-xs">Local (No‑LLM)</div>
              </button>
            </div>
          </div>

          {provider !== 'local' && (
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
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/30 ring-1 ring-amber-500'
                        : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="text-left">
                      <div className={`font-bold text-sm ${currentModel === m.id ? 'text-amber-600 dark:text-amber-400' : 'text-slate-700 dark:text-slate-200'}`}>
                        {m.name}
                      </div>
                      <div className="text-[10px] text-slate-500">{m.desc}</div>
                    </div>
                    {currentModel === m.id && (
                      <i className="fa-solid fa-circle-check text-amber-500"></i>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 bg-slate-50 dark:bg-slate-800/50 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-sm hover:opacity-90 transition-all active:scale-95"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-6 py-2.5 bg-amber-500 text-white rounded-xl font-bold text-sm hover:opacity-90 transition-all active:scale-95"
          >
            Clean Markdown
          </button>
        </div>
      </div>
    </div>
  );
};

export default RefineModal;
