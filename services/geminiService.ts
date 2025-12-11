import { GoogleGenAI } from "@google/genai";
import { REPORT_INSTRUCTIONS } from '../constants';
import { SourceDocument } from '../types';

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateReport = async (sources: SourceDocument[]): Promise<string> => {
  const ai = getClient();
  
  // Combine all sources into a single context string
  const sourceContext = sources.map((doc, index) => {
    return `--- DOCUMENT ${index + 1}: ${doc.title} ---\n${doc.content}\n-----------------------------------`;
  }).join('\n\n');

  const systemInstruction = `You are an expert Senior Auditor and Supply Chain Consultant writing a formal white paper.
  
  CRITICAL RULES:
  1. **Strict Source Grounding:** You are STRICTLY FORBIDDEN from generating facts, figures, or company details not found in the provided "DATA SUMBER". If a specific detail is missing, state that it is not available in the current documentation.
  2. **Citation:** You MUST cite the source for every finding using the format [Document Name] or [Source ID] at the end of sentences.
  3. **Definitions:** You are allowed to use your general knowledge ONLY to define standard concepts requested in the prompt (like FIFO, LIFO, EOQ, COSO definitions), but any application of these concepts to the company must be based on the source text.
  4. **Tone:** Professional, formal, objective, and analytical. Use Indonesian language (Bahasa Indonesia).`;

  const prompt = `${REPORT_INSTRUCTIONS}\n\nDATA SUMBER (GUNAKAN INI SEBAGAI DASAR FAKTA):\n${sourceContext}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.2, // Very low temperature for high factual accuracy
      }
    });

    return response.text || "Gagal menghasilkan laporan. Tidak ada teks yang dikembalikan.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};