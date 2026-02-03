
// We use a CDN version of PDF.js because it's easier to manage in this environment
const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
const PDFJS_WORKER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

let pdfjsLoaded = false;

export const loadPdfJs = async (): Promise<any> => {
  if (pdfjsLoaded) return (window as any).pdfjsLib;

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = PDFJS_CDN;
    script.onload = () => {
      const pdfjsLib = (window as any).pdfjsLib;
      pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_CDN;
      pdfjsLoaded = true;
      resolve(pdfjsLib);
    };
    script.onerror = reject;
    document.head.appendChild(script);
  });
};

/**
 * Converts a PDF (provided as an ArrayBuffer) into an array of base64 images.
 */
export const pdfToImages = async (
  data: ArrayBuffer, 
  onProgress: (current: number, total: number) => void
): Promise<string[]> => {
  const pdfjsLib = await loadPdfJs();
  
  /**
   * CRITICAL FIX: We must slice the ArrayBuffer before passing it to PDF.js.
   * PDF.js often transfers the buffer to a Web Worker to improve performance.
   * Transferring a buffer "detaches" it, making it unusable and un-clonable 
   * in the main thread (e.g., when trying to save it to IndexedDB later).
   * By slicing it here, we give PDF.js its own copy to transfer/detach, 
   * preserving the original buffer for our local storage.
   */
  const dataForPdfJs = data.slice(0);
  
  const pdf = await pdfjsLib.getDocument({ data: dataForPdfJs }).promise;
  const numPages = pdf.numPages;
  const images: string[] = [];

  for (let i = 1; i <= numPages; i++) {
    onProgress(i, numPages);
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better OCR
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) throw new Error("Could not create canvas context");
    
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({ canvasContext: context, viewport }).promise;
    images.push(canvas.toDataURL('image/jpeg', 0.85));
  }

  return images;
};
