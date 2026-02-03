
import React from 'react';
import { StoredDocument } from '../types';

interface SidebarProps {
  documents: StoredDocument[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onAddNew: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ documents, selectedId, onSelect, onDelete, onAddNew }) => {
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <aside className="w-80 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full transition-colors">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h2 className="font-bold text-slate-800 dark:text-slate-100">Your Documents</h2>
        <button 
          onClick={onAddNew}
          className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center hover:bg-indigo-100 dark:hover:bg-indigo-800 transition-colors"
          title="Add New Document"
        >
          <i className="fa-solid fa-plus text-sm"></i>
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {documents.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="text-slate-300 dark:text-slate-700 mb-2"><i className="fa-solid fa-folder-open text-3xl"></i></div>
            <p className="text-sm text-slate-400 dark:text-slate-600">No documents yet. Upload your first PDF to begin.</p>
          </div>
        ) : (
          documents.sort((a, b) => b.createdAt - a.createdAt).map(doc => (
            <div 
              key={doc.id}
              onClick={() => onSelect(doc.id)}
              className={`
                group relative p-3 rounded-xl cursor-pointer transition-all border-2
                ${selectedId === doc.id 
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800' 
                  : 'bg-white dark:bg-slate-900 border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50'}
              `}
            >
              <div className="flex items-start gap-3">
                <div className={`
                  w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
                  ${doc.status === 'completed' 
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' 
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'}
                `}>
                  <i className={`fa-solid ${doc.status === 'completed' ? 'fa-check-circle' : 'fa-file-pdf'}`}></i>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate pr-6">{doc.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium uppercase tracking-wider">{formatSize(doc.size)}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                      doc.status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' :
                      doc.status === 'processing' ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 animate-pulse' :
                      'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    }`}>
                      {doc.status.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
              
              <button 
                onClick={(e) => { e.stopPropagation(); onDelete(doc.id); }}
                className="absolute top-2 right-2 w-6 h-6 rounded-md text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center"
              >
                <i className="fa-solid fa-xmark text-xs"></i>
              </button>
            </div>
          ))
        )}
      </div>
      
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-2 text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest">
          <i className="fa-solid fa-database"></i>
          Stored Locally
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
