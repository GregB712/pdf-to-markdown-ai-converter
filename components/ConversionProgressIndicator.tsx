
import React from 'react';
import { ConversionProgress } from '../types';

interface Props {
  progress: ConversionProgress;
  onCancel?: () => void;
}

const ConversionProgressIndicator: React.FC<Props> = ({ progress, onCancel }) => {
  const percentage = Math.round((progress.currentPage / progress.totalPages) * 100) || 0;

  return (
    <div className="w-full max-w-md mx-auto p-8 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-indigo-100 dark:border-indigo-900/30 transition-colors">
      <div className="flex flex-col items-center text-center">
        <div className="w-16 h-16 mb-6 relative">
          <div className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-900/20 rounded-full"></div>
          <div 
            className="absolute inset-0 border-4 border-indigo-600 dark:border-indigo-400 rounded-full border-t-transparent animate-spin"
            style={{ animationDuration: '1.5s' }}
          ></div>
          <div className="absolute inset-0 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
            {percentage}%
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Analyzing Document</h3>
        <p className="text-slate-500 dark:text-slate-400 mb-8">{progress.message}</p>
        
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-500 ease-out rounded-full"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        
        <div className="flex justify-between w-full text-xs font-medium text-slate-400 dark:text-slate-500 mb-8">
          <span>Page {progress.currentPage} of {progress.totalPages}</span>
          <span>{percentage}% complete</span>
        </div>

        {onCancel && (
          <button
            onClick={onCancel}
            className="w-full py-2.5 px-4 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 rounded-xl text-sm font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-2 mb-8"
          >
            <i className="fa-solid fa-stop-circle"></i>
            Cancel Analysis
          </button>
        )}
        
        <div className="flex gap-4 text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-widest font-bold">
          <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></div> OCR</span>
          <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div> Structure</span>
        </div>
      </div>
    </div>
  );
};

export default ConversionProgressIndicator;
