
import React, { useState, useMemo } from 'react';
import { marked } from 'marked';

interface MarkdownResultProps {
  content: string;
  fileName?: string;
  originalContent?: string;
  cleanedContent?: string;
  onRefine: () => void;
  isRefining: boolean;
  onClear: () => void;
}

const MarkdownResult: React.FC<MarkdownResultProps> = ({
  content,
  fileName,
  originalContent,
  cleanedContent,
  onRefine,
  isRefining,
  onClear
}) => {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'split' | 'raw' | 'preview' | 'compare'>('split');

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const defaultName = 'converted_document.md';
    if (!fileName || typeof fileName !== 'string') {
      a.download = defaultName;
    } else {
      const sanitizedName = fileName.trim() || defaultName;
      const baseName = sanitizedName.replace(/\.[^/.]+$/, '');
      a.download = `${baseName || 'converted_document'}.md`;
    }
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderedHtml = useMemo(() => {
    return marked.parse(content || '');
  }, [content]);

  const diffRows = useMemo(() => {
    if (!originalContent || !cleanedContent) return [];
    const leftLines = originalContent.split('\n');
    const rightLines = cleanedContent.split('\n');
    const n = leftLines.length;
    const m = rightLines.length;
    const dp: number[][] = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        if (leftLines[i - 1] === rightLines[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
          dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
      }
    }

    const rows: Array<{ type: 'equal' | 'add' | 'remove'; left?: string; right?: string }> = [];
    let i = n;
    let j = m;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && leftLines[i - 1] === rightLines[j - 1]) {
        rows.push({ type: 'equal', left: leftLines[i - 1], right: rightLines[j - 1] });
        i--;
        j--;
      } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
        rows.push({ type: 'add', right: rightLines[j - 1] });
        j--;
      } else if (i > 0) {
        rows.push({ type: 'remove', left: leftLines[i - 1] });
        i--;
      }
    }

    return rows.reverse();
  }, [originalContent, cleanedContent]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 flex flex-col h-full overflow-hidden animate-in fade-in zoom-in-95 duration-300 transition-colors">
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
           <button 
            onClick={onClear}
            className="w-8 h-8 rounded-lg text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-600 dark:hover:text-slate-200 transition-all flex items-center justify-center"
            title="Go Back"
          >
            <i className="fa-solid fa-arrow-left"></i>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <i className="fa-solid fa-file-lines"></i>
            </div>
            <h2 className="font-bold text-slate-800 dark:text-slate-100 hidden sm:block">Markdown Result</h2>
          </div>
        </div>

        <div className="flex items-center bg-slate-200/50 dark:bg-slate-800 p-1 rounded-xl">
          <button 
            onClick={() => setViewMode('raw')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${viewMode === 'raw' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            Raw
          </button>
          <button 
            onClick={() => setViewMode('split')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${viewMode === 'split' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            Split
          </button>
          <button 
            onClick={() => setViewMode('preview')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${viewMode === 'preview' ? 'bg-white dark:bg-slate-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
          >
            Preview
          </button>
          <button 
            onClick={() => setViewMode('compare')}
            disabled={!originalContent || !cleanedContent}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
              viewMode === 'compare'
                ? 'bg-white dark:bg-slate-700 shadow-sm text-amber-600 dark:text-amber-400'
                : (originalContent && cleanedContent ? 'text-slate-500 dark:text-slate-400' : 'text-slate-400 cursor-not-allowed')
            }`}
            title={originalContent && cleanedContent ? 'Compare original vs cleaned' : 'Run Keep Important to enable compare'}
          >
            Compare
          </button>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={onRefine}
            disabled={isRefining || !content}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all flex items-center gap-2 ${
              isRefining || !content
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-500 cursor-not-allowed'
                : 'bg-amber-500 text-white hover:bg-amber-600 shadow-md shadow-amber-100 dark:shadow-amber-900/20'
            }`}
            title="Keep only important sections using AI"
          >
            <i className={`fa-solid ${isRefining ? 'fa-spinner fa-spin' : 'fa-filter'}`}></i>
            <span className="hidden sm:inline">{isRefining ? 'Cleaning...' : 'Keep Important'}</span>
          </button>
          <button 
            onClick={handleCopy}
            className="px-4 py-2 text-sm font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2"
          >
            <i className={`fa-solid ${copied ? 'fa-check text-emerald-500' : 'fa-copy'}`}></i>
            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy'}</span>
          </button>
          <button 
            onClick={handleDownload}
            className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-100 dark:shadow-indigo-900/20 transition-all flex items-center gap-2"
          >
            <i className="fa-solid fa-download"></i>
            <span className="hidden sm:inline">Download</span>
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-hidden flex divide-x divide-slate-200 dark:divide-slate-800">
        {viewMode === 'compare' ? (
          <div className="flex-1 overflow-auto bg-slate-950 text-slate-200">
            <div className="grid grid-cols-2 gap-0 text-xs uppercase tracking-widest text-slate-400 border-b border-slate-800">
              <div className="px-6 py-3">Original</div>
              <div className="px-6 py-3 border-l border-slate-800">Cleaned</div>
            </div>
            <div className="text-sm font-mono">
              {diffRows.length === 0 ? (
                <div className="px-6 py-4 text-slate-400">No diff available.</div>
              ) : (
                diffRows.map((row, idx) => (
                  <div key={idx} className="grid grid-cols-2 border-b border-slate-900/60">
                    <div className={`px-6 py-1.5 whitespace-pre-wrap ${row.type === 'remove' ? 'bg-red-950/40 text-red-200' : row.type === 'equal' ? 'bg-transparent text-slate-200' : 'bg-slate-950/40 text-slate-500'}`}>
                      {row.left ?? ''}
                    </div>
                    <div className={`px-6 py-1.5 whitespace-pre-wrap border-l border-slate-900/60 ${row.type === 'add' ? 'bg-emerald-950/40 text-emerald-200' : row.type === 'equal' ? 'bg-transparent text-slate-200' : 'bg-slate-950/40 text-slate-500'}`}>
                      {row.right ?? ''}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <>
            {(viewMode === 'raw' || viewMode === 'split') && (
              <div className={`h-full overflow-auto p-8 font-mono text-sm bg-slate-950 text-slate-300 selection:bg-indigo-500 selection:text-white leading-relaxed ${viewMode === 'split' ? 'w-1/2' : 'w-full'}`}>
                <pre className="whitespace-pre-wrap">{content || '# No content extracted'}</pre>
              </div>
            )}
            
            {(viewMode === 'preview' || viewMode === 'split') && (
              <div className={`h-full overflow-auto p-8 bg-white dark:bg-slate-900 ${viewMode === 'split' ? 'w-1/2' : 'w-full'}`}>
                <div 
                  className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-indigo-600 prose-img:rounded-xl"
                  dangerouslySetInnerHTML={{ __html: renderedHtml }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MarkdownResult;
