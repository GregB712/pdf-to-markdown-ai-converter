
import { GoogleGenAI } from "@google/genai";

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
const OPENAI_MAX_OUTPUT_TOKENS = 4000;

type OpenAITextContent = {
  type: "text";
  text: string;
};

type OpenAIImageContent = {
  type: "image_url";
  image_url: { url: string };
};

type OpenAIChatMessage = {
  role: "system" | "user";
  content: string | Array<OpenAITextContent | OpenAIImageContent>;
};

type OpenAIChatRequestBody = {
  model: string;
  messages: OpenAIChatMessage[];
  max_tokens?: number;
  max_completion_tokens?: number;
};

const usesCompletionTokenLimit = (model: string): boolean => {
  const normalizedModel = model.toLowerCase();
  return normalizedModel.startsWith("gpt-5") || /^o\d/.test(normalizedModel);
};

const buildOpenAIChatRequestBody = (model: string, messages: OpenAIChatMessage[]): OpenAIChatRequestBody => {
  const body: OpenAIChatRequestBody = {
    model,
    messages,
  };

  if (usesCompletionTokenLimit(model)) {
    body.max_completion_tokens = OPENAI_MAX_OUTPUT_TOKENS;
  } else {
    body.max_tokens = OPENAI_MAX_OUTPUT_TOKENS;
  }

  // GPT-5/o-series models reject non-default temperature values, so leave it omitted.
  return body;
};

const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 2000
): Promise<T> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      if (error instanceof TypeError && error.message === 'Failed to fetch') {
        throw new Error("Network request failed. If using Docling, verify your Python server is running and CORS is enabled.");
      }

      const isRetryable = 
        error?.message?.includes('429') || 
        error?.message?.includes('RESOURCE_EXHAUSTED') ||
        error?.message?.includes('500') ||
        error?.message?.includes('503');

      if (!isRetryable || i === maxRetries - 1) throw error;
      const delay = initialDelay * Math.pow(2, i);
      await sleep(delay);
    }
  }
  throw lastError;
};

export const convertWithGemini = async (base64Image: string, model: string, apiKey: string): Promise<string> => {
  return withRetry(async () => {
    if (!apiKey) throw new Error("Gemini API Key is missing.");
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1],
            },
          },
          {
            text: "Convert this document page into clean Markdown. Preserve structure and tables. Return ONLY markdown.",
          },
        ],
      },
    });
    return response.text || "";
  });
};

export const convertWithOpenAI = async (base64Image: string, apiKey: string, model: string): Promise<string> => {
  if (!apiKey) throw new Error("OpenAI API Key is missing.");
  
  return withRetry(async () => {
    const messages: OpenAIChatMessage[] = [
      {
        role: "user",
        content: [
          { type: "text", text: "Convert this image into perfect Markdown." },
          { type: "image_url", image_url: { url: base64Image } }
        ]
      }
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(buildOpenAIChatRequestBody(model, messages))
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`OpenAI Error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  });
};

export const convertPdfWithDocling = async (pdfData: ArrayBuffer, fileName: string, endpoint: string): Promise<string> => {
  if (!endpoint) throw new Error("Docling endpoint not configured.");
  
  const formData = new FormData();
  const blob = new Blob([pdfData], { type: 'application/pdf' });
  formData.append('file', blob, fileName);

  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Docling API Error: ${response.status}. ${errorText}`);
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await response.json();
    if (data.error) throw new Error(`Docling Server Error: ${data.error}`);
    return data.markdown || data.text || JSON.stringify(data);
  } else {
    return await response.text();
  }
};

export const convertImageToMarkdown = async (
  base64Image: string, 
  provider: 'gemini' | 'openai', 
  options: { model: string; openaiKey?: string; geminiKey?: string }
): Promise<string> => {
  if (provider === 'openai') {
    return convertWithOpenAI(base64Image, options.openaiKey || '', options.model);
  }
  return convertWithGemini(base64Image, options.model, options.geminiKey || '');
};

export const refineMarkdownImportantSections = async (
  markdown: string,
  provider: 'gemini' | 'openai',
  options: { model: string; openaiKey?: string; geminiKey?: string }
): Promise<string> => {
  const prompt =
    "You are cleaning Markdown extracted from a PDF. Keep ONLY the important content: " +
    "titles, headings, paragraphs, lists, tables, figures/captions, and meaningful metadata. " +
    "Remove pagination, headers/footers, page numbers, editor names, boilerplate, " +
    "copyright notices, repeated UI artifacts, and any junk or duplicated lines. " +
    "Preserve the logical structure and return ONLY Markdown.";

  if (provider === 'openai') {
    if (!options.openaiKey) throw new Error("OpenAI API Key is missing.");
    return withRetry(async () => {
      const messages: OpenAIChatMessage[] = [
        { role: "system", content: "You are a precise Markdown editor." },
        { role: "user", content: `${prompt}\n\nMarkdown:\n\n${markdown}` }
      ];

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${options.openaiKey}`
        },
        body: JSON.stringify(buildOpenAIChatRequestBody(options.model, messages))
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`OpenAI Error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0].message.content || "";
    });
  }

  return withRetry(async () => {
    if (!options.geminiKey) throw new Error("Gemini API Key is missing.");
    const ai = new GoogleGenAI({ apiKey: options.geminiKey });
    const response = await ai.models.generateContent({
      model: options.model,
      contents: {
        parts: [
          { text: prompt },
          { text: markdown }
        ],
      },
    });
    return response.text || "";
  });
};

export const cleanMarkdownNoLLM = async (
  markdown: string,
  endpoint: string
): Promise<string> => {
  if (!endpoint) throw new Error("No-LLM cleaning endpoint not configured.");
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ markdown })
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(`Clean API Error: ${response.status}. ${errorText}`);
  }

  const data = await response.json().catch(() => ({}));
  return data.cleaned || "";
};
