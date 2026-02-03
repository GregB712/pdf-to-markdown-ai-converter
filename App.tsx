
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dropzone from './components/Dropzone';
import MarkdownResult from './components/MarkdownResult';
import ConversionProgressIndicator from './components/ConversionProgressIndicator';
import SettingsModal from './components/SettingsModal';
import RefineModal from './components/RefineModal';
import { pdfToImages } from './services/pdfProcessor';
import { convertImageToMarkdown, convertPdfWithDocling, refineMarkdownImportantSections, cleanMarkdownNoLLM } from './services/aiService';
import { getAllDocuments, saveDocument, deleteDocument } from './services/db';
import { StoredDocument, ConversionProgress } from './types';

const App: React.FC = () => {
  const [documents, setDocuments] = useState<StoredDocument[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<ConversionProgress | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRefining, setIsRefining] = useState(false);
  const [isRefineOpen, setIsRefineOpen] = useState(false);
  
  // Settings state
  const [aiProvider, setAiProvider] = useState<'gemini' | 'openai' | 'docling'>(() => {
    return (localStorage.getItem('ai_provider') as 'gemini' | 'openai' | 'docling') || 'gemini';
  });
  const [geminiModel, setGeminiModel] = useState(() => {
    return localStorage.getItem('gemini_model') || 'gemini-3-flash-preview';
  });
  const [geminiKey, setGeminiKey] = useState(() => {
    return localStorage.getItem('gemini_key') || '';
  });
  const [openaiModel, setOpenaiModel] = useState(() => {
    return localStorage.getItem('openai_model') || 'gpt-4o';
  });
  const [openaiKey, setOpenaiKey] = useState(() => {
    return localStorage.getItem('openai_key') || '';
  });
  const [doclingEndpoint, setDoclingEndpoint] = useState(() => {
    return localStorage.getItem('docling_endpoint') || 'http://localhost:8000/convert';
  });
  const [cleanEndpoint, setCleanEndpoint] = useState(() => {
    return localStorage.getItem('clean_endpoint') || 'http://localhost:8001/clean';
  });

  const [refineProvider, setRefineProvider] = useState<'gemini' | 'openai' | 'local'>(() => {
    return (localStorage.getItem('refine_provider') as 'gemini' | 'openai' | 'local') || 'gemini';
  });
  const [refineGeminiModel, setRefineGeminiModel] = useState(() => {
    return localStorage.getItem('refine_gemini_model') || 'gemini-3-flash-preview';
  });
  const [refineOpenaiModel, setRefineOpenaiModel] = useState(() => {
    return localStorage.getItem('refine_openai_model') || 'gpt-4o';
  });

  // Calculate activeModel at component scope for use in rendering and conversion
  const activeModel = aiProvider === 'gemini' ? geminiModel : openaiModel;

  const abortControllerRef = useRef<AbortController | null>(null);

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === null ? true : saved === 'dark';
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('ai_provider', aiProvider);
    localStorage.setItem('openai_key', openaiKey);
    localStorage.setItem('gemini_model', geminiModel);
    localStorage.setItem('gemini_key', geminiKey);
    localStorage.setItem('openai_model', openaiModel);
    localStorage.setItem('docling_endpoint', doclingEndpoint);
    localStorage.setItem('clean_endpoint', cleanEndpoint);
  }, [aiProvider, openaiKey, geminiModel, openaiModel, doclingEndpoint, geminiKey, cleanEndpoint]);

  useEffect(() => {
    localStorage.setItem('refine_provider', refineProvider);
    localStorage.setItem('refine_gemini_model', refineGeminiModel);
    localStorage.setItem('refine_openai_model', refineOpenaiModel);
  }, [refineProvider, refineGeminiModel, refineOpenaiModel]);

  useEffect(() => {
    const loadDocs = async () => {
      const docs = await getAllDocuments();
      setDocuments(docs);
    };
    loadDocs();
  }, []);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  const selectedDoc = documents.find(d => d.id === selectedId);

  const handleFilesSelect = async (files: File[]) => {
    const newDocs: StoredDocument[] = [];
    for (const file of files) {
      const buffer = await file.arrayBuffer();
      const doc: StoredDocument = {
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        type: file.type,
        pdfData: buffer,
        markdown: '',
        status: 'pending',
        createdAt: Date.now(),
      };
      await saveDocument(doc);
      newDocs.push(doc);
    }
    setDocuments(prev => [...newDocs, ...prev]);
    if (newDocs.length > 0) setSelectedId(newDocs[0].id);
  };

  const handleCancel = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsProcessing(false);
      setProgress(null);
      if (selectedId) {
        const doc = documents.find(d => d.id === selectedId);
        if (doc) {
          const updatedDoc: StoredDocument = { ...doc, status: 'pending' };
          setDocuments(prev => prev.map(d => d.id === selectedId ? updatedDoc : d));
          await saveDocument(updatedDoc);
        }
      }
    }
  }, [selectedId, documents]);

  const startConversion = async (id: string) => {
    const doc = documents.find(d => d.id === id);
    if (!doc) return;

    if (aiProvider === 'openai' && !openaiKey) {
      setIsSettingsOpen(true);
      return;
    }
    if (aiProvider === 'gemini' && !geminiKey) {
      setIsSettingsOpen(true);
      return;
    }
    if (aiProvider === 'docling' && !doclingEndpoint) {
      setIsSettingsOpen(true);
      return;
    }

    abortControllerRef.current = new AbortController();
    const signal = abortControllerRef.current.signal;

    setIsProcessing(true);
    setProgress({
      currentPage: 0,
      totalPages: 1,
      status: 'processing',
      message: 'Processing document...',
    });

    try {
      const updatedDocProcessing: StoredDocument = { ...doc, status: 'processing' };
      setDocuments(prev => prev.map(d => d.id === id ? updatedDocProcessing : d));
      await saveDocument(updatedDocProcessing);

      let fullMarkdown = '';

      if (aiProvider === 'docling') {
        setProgress({
          currentPage: 1,
          totalPages: 1,
          status: 'processing',
          message: 'Extracting structure with Docling...',
        });
        fullMarkdown = await convertPdfWithDocling(doc.pdfData, doc.name, doclingEndpoint);
      } else {
        const images = await pdfToImages(doc.pdfData, (current, total) => {
          setProgress({
            currentPage: current,
            totalPages: total,
            status: 'processing',
            message: `Preparing pages: ${current} of ${total}...`,
          });
        });

        if (signal.aborted) return;

        for (let i = 0; i < images.length; i++) {
          if (signal.aborted) return;
          setProgress({
            currentPage: i + 1,
            totalPages: images.length,
            status: 'processing',
            message: `AI parsing page ${i + 1} with ${activeModel}...`,
          });
          
          const pageMd = await convertImageToMarkdown(images[i], aiProvider, {
            model: activeModel,
            openaiKey: openaiKey,
            geminiKey: geminiKey
          });
          
          fullMarkdown += pageMd + '\n\n---\n\n';
          if (i < images.length - 1 && !signal.aborted) {
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
      }

      if (signal.aborted) return;

      const completedDoc: StoredDocument = { ...doc, markdown: fullMarkdown, status: 'completed' };
      setDocuments(prev => prev.map(d => d.id === id ? completedDoc : d));
      await saveDocument(completedDoc);
      setProgress(null);
    } catch (err: any) {
      if (signal.aborted) return;
      console.error(err);
      const errorMessage = err?.message || "Conversion failed.";
      const errorDoc: StoredDocument = { ...doc, status: 'error', error: errorMessage };
      setDocuments(prev => prev.map(d => d.id === id ? errorDoc : d));
      await saveDocument(errorDoc);
      setProgress(null);
    } finally {
      setIsProcessing(false);
      abortControllerRef.current = null;
    }
  };

  const handleDelete = async (id: string) => {
    await deleteDocument(id);
    setDocuments(prev => prev.filter(d => d.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleRefineMarkdown = async () => {
    if (!selectedDoc || !selectedDoc.markdown) return;
    if (isRefining) return;

    if (refineProvider === 'openai' && !openaiKey) {
      setIsSettingsOpen(true);
      return;
    }
    if (refineProvider === 'gemini' && !geminiKey) {
      setIsSettingsOpen(true);
      return;
    }
    if (refineProvider === 'local' && !cleanEndpoint) {
      setIsSettingsOpen(true);
      return;
    }

    setIsRefining(true);
    try {
      const refined = refineProvider === 'local'
        ? await cleanMarkdownNoLLM(selectedDoc.markdown, cleanEndpoint)
        : await refineMarkdownImportantSections(
            selectedDoc.markdown,
            refineProvider,
            {
              model: refineProvider === 'gemini' ? refineGeminiModel : refineOpenaiModel,
              openaiKey: openaiKey,
              geminiKey: geminiKey
            }
          );

      const originalMarkdown = selectedDoc.originalMarkdown || selectedDoc.markdown;
      const updatedDoc: StoredDocument = {
        ...selectedDoc,
        originalMarkdown,
        cleanedMarkdown: refined,
        markdown: refined
      };
      setDocuments(prev => prev.map(d => d.id === selectedDoc.id ? updatedDoc : d));
      await saveDocument(updatedDoc);
    } catch (err: any) {
      console.error(err);
      const errorMessage = err?.message || "Cleanup failed.";
      const errorDoc: StoredDocument = { ...selectedDoc, error: errorMessage };
      setDocuments(prev => prev.map(d => d.id === selectedDoc.id ? errorDoc : d));
      await saveDocument(errorDoc);
    } finally {
      setIsRefining(false);
    }
  };

  const handleOpenRefine = () => {
    setIsRefineOpen(true);
  };

  const handleConfirmRefine = async () => {
    setIsRefineOpen(false);
    await handleRefineMarkdown();
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <Header 
        isDarkMode={isDarkMode} 
        toggleDarkMode={toggleDarkMode} 
        onOpenSettings={() => setIsSettingsOpen(true)}
      />
      
      <div className="flex flex-1 overflow-hidden">
        <Sidebar 
          documents={documents} 
          selectedId={selectedId} 
          onSelect={setSelectedId} 
          onDelete={handleDelete}
          onAddNew={() => setSelectedId(null)}
        />
        
        <main className="flex-1 overflow-hidden flex flex-col relative">
          {selectedId === null ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 max-w-4xl mx-auto w-full">
              <div className="text-center mb-12">
                <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4 tracking-tight">AI PDF to Markdown</h2>
                <p className="text-lg text-slate-500 dark:text-slate-400">
                  Select between Gemini, OpenAI, or Docling for document analysis.
                </p>
              </div>
              <Dropzone onFilesSelect={handleFilesSelect} isLoading={false} />
            </div>
          ) : (
            <div className="flex-1 flex flex-col overflow-hidden">
              {selectedDoc?.status === 'completed' ? (
                <div className="flex-1 p-6 overflow-hidden">
                  <MarkdownResult
                    content={selectedDoc.markdown}
                    fileName={selectedDoc.name}
                    originalContent={selectedDoc.originalMarkdown}
                    cleanedContent={selectedDoc.cleanedMarkdown}
                    onRefine={handleOpenRefine}
                    isRefining={isRefining}
                    onClear={() => setSelectedId(null)}
                  />
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8">
                  {isProcessing && progress ? (
                    <ConversionProgressIndicator progress={progress} onCancel={handleCancel} />
                  ) : (
                    <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 max-w-lg w-full text-center">
                      <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mx-auto mb-6 text-3xl">
                        <i className="fa-solid fa-file-pdf"></i>
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{selectedDoc?.name}</h3>
                      <p className="text-slate-500 dark:text-slate-400 mb-8">
                        Ready to convert using <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                          {aiProvider === 'docling' ? 'Docling' : `${aiProvider} (${activeModel})`}
                        </span>.
                      </p>
                      
                      {selectedDoc?.status === 'error' && (
                        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-xl text-red-600 dark:text-red-400 text-sm text-left flex gap-3">
                          <i className="fa-solid fa-circle-exclamation mt-0.5"></i>
                          <span>{selectedDoc.error}</span>
                        </div>
                      )}
                      
                      <button 
                        onClick={() => startConversion(selectedId!)}
                        className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20"
                      >
                        Start {aiProvider.charAt(0).toUpperCase() + aiProvider.slice(1)} Conversion
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        provider={aiProvider}
        setProvider={setAiProvider}
        geminiModel={geminiModel}
        setGeminiModel={setGeminiModel}
        geminiKey={geminiKey}
        setGeminiKey={setGeminiKey}
        cleanEndpoint={cleanEndpoint}
        setCleanEndpoint={setCleanEndpoint}
        openaiModel={openaiModel}
        setOpenaiModel={setOpenaiModel}
        openaiKey={openaiKey}
        setOpenaiKey={setOpenaiKey}
        doclingEndpoint={doclingEndpoint}
        setDoclingEndpoint={setDoclingEndpoint}
      />

      <RefineModal
        isOpen={isRefineOpen}
        onClose={() => setIsRefineOpen(false)}
        onConfirm={handleConfirmRefine}
        provider={refineProvider}
        setProvider={setRefineProvider}
        geminiModel={refineGeminiModel}
        setGeminiModel={setRefineGeminiModel}
        openaiModel={refineOpenaiModel}
        setOpenaiModel={setRefineOpenaiModel}
      />
    </div>
  );
};

export default App;
