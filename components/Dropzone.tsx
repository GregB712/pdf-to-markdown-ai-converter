
import React, { useRef } from 'react';

interface DropzoneProps {
  onFilesSelect: (files: File[]) => void;
  isLoading: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFilesSelect, isLoading }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // Fix: Explicitly cast to File[] to avoid 'unknown' type error when accessing 'type'
    const droppedFiles = (Array.from(e.dataTransfer.files) as File[]).filter(f => f.type === 'application/pdf');
    if (droppedFiles.length > 0) {
      onFilesSelect(droppedFiles);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onFilesSelect(Array.from(files));
    }
  };

  return (
    <div 
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={isLoading ? undefined : handleClick}
      className={`
        relative w-full border-2 border-dashed rounded-2xl p-12 transition-all cursor-pointer
        flex flex-col items-center justify-center text-center
        ${isLoading 
          ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50/30 dark:bg-indigo-900/10' 
          : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/10'}
      `}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleChange} 
        accept="application/pdf" 
        multiple
        className="hidden"
      />
      
      <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-6 transition-colors ${isLoading ? 'bg-indigo-100 dark:bg-indigo-900/40' : 'bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/40'}`}>
        <i className={`fa-solid fa-file-pdf text-2xl ${isLoading ? 'text-indigo-400 animate-pulse' : 'text-slate-400 dark:text-slate-500'}`}></i>
      </div>
      
      <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-2">
        {isLoading ? 'Processing...' : 'Upload PDF Documents'}
      </h3>
      <p className="text-slate-500 dark:text-slate-400 max-w-sm mb-6">
        Drag and drop multiple PDFs here, or click to browse. Files will be saved locally for later access.
      </p>
      
      {!isLoading && (
        <div className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-semibold shadow-md hover:bg-indigo-700 transition-all transform active:scale-95">
          Select PDF Files
        </div>
      )}
    </div>
  );
};

export default Dropzone;
