
export type ConversionStatus = 'pending' | 'processing' | 'completed' | 'error';

export interface StoredDocument {
  id: string;
  name: string;
  size: number;
  type: string;
  pdfData: ArrayBuffer;
  markdown: string;
  originalMarkdown?: string;
  cleanedMarkdown?: string;
  status: ConversionStatus;
  createdAt: number;
  error?: string;
}

export interface ConversionProgress {
  currentPage: number;
  totalPages: number;
  status: ConversionStatus;
  message: string;
}
