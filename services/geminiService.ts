
import { GoogleGenAI } from "@google/genai";

// Always use process.env.API_KEY directly as a named parameter.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Sleeps for a given amount of time.
 */
const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Custom retry wrapper with exponential backoff.
 */
const withRetry = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 5,
  initialDelay: number = 2000
): Promise<T> => {
  let lastError: any;
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Check if it's a rate limit error (429) or a temporary server error (5xx)
      const isRetryable = 
        error?.message?.includes('429') || 
        error?.message?.includes('RESOURCE_EXHAUSTED') ||
        error?.message?.includes('500') ||
        error?.message?.includes('503');

      if (!isRetryable || i === maxRetries - 1) {
        throw error;
      }

      // Exponential backoff: 2s, 4s, 8s, 16s...
      const delay = initialDelay * Math.pow(2, i);
      console.warn(`Gemini API rate limited. Retrying in ${delay}ms... (Attempt ${i + 1}/${maxRetries})`);
      await sleep(delay);
    }
  }
  throw lastError;
};

export const convertImageToMarkdown = async (base64Image: string): Promise<string> => {
  return withRetry(async () => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1],
              },
            },
            {
              text: "You are an expert OCR and document structure analyzer. Convert the provided image of a document page into high-quality, well-formatted Markdown. Keep the text exactly as it is. Maintain headers, tables, lists, and bold/italic text as seen in the document. Do not include any meta-commentary, just return the Markdown content of the page.",
            },
          ],
        },
      });

      if (!response.text) {
        throw new Error("Empty response from AI model.");
      }

      return response.text;
    } catch (error: any) {
      // Re-throw so withRetry can handle it
      throw error;
    }
  });
};
