import { GoogleGenAI, Type } from "@google/genai";
import { VocabularyCard } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateSpeech = async (text: string): Promise<void> => {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    if (!synth) {
      console.warn("Browser does not support SpeechSynthesis");
      resolve();
      return;
    }

    // Cancel any ongoing speech to prevent queue buildup
    if (synth.speaking) {
      synth.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    // Slightly slower rate is better for kids learning
    utterance.rate = 0.8; 
    utterance.pitch = 1.1; // A slightly higher pitch sounds friendlier

    // Try to select a natural sounding voice
    const setVoice = () => {
      const voices = synth.getVoices();
      // Prioritize Google voices or standard US English voices which are usually high quality
      const preferredVoice = voices.find(v => 
        (v.name.includes('Google') && v.lang === 'en-US') || 
        (v.name.includes('Samantha')) || 
        v.lang === 'en-US'
      );
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
    };

    // Handling the case where voices are loaded asynchronously (e.g. Chrome)
    if (synth.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = setVoice;
    } else {
      setVoice();
    }

    utterance.onend = () => {
      resolve();
    };

    utterance.onerror = (e) => {
      console.error("TTS Error:", e);
      resolve(); // Resolve anyway to ensure UI doesn't hang
    };

    synth.speak(utterance);
  });
};

export const generateNewCards = async (topic: string): Promise<VocabularyCard[]> => {
  if (!apiKey) return [];

  try {
    const prompt = `Generate 4 simple English vocabulary words related to "${topic}" for a 4-year-old child. 
    Include an appropriate emoji, a simple Chinese translation, a background color (tailwind class like bg-red-100, bg-blue-100, etc), 
    and a very short fun fact (max 5 words).`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              word: { type: Type.STRING },
              emoji: { type: Type.STRING },
              translation: { type: Type.STRING },
              color: { type: Type.STRING },
              funFact: { type: Type.STRING },
            },
            required: ["word", "emoji", "translation", "color", "funFact"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    
    const rawData = JSON.parse(text);
    return rawData.map((item: any, index: number) => ({
      id: `${topic}-${Date.now()}-${index}`,
      ...item
    }));

  } catch (error) {
    console.error("Generation Error:", error);
    return [];
  }
};