
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ChapterContent, HistoricalContext, ChatMessage, VerseAnalysis, Language } from "../types";
import { CacheService } from "./cacheService";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const TEXT_MODEL = 'gemini-2.5-flash';
const IMAGE_MODEL = 'imagen-4.0-generate-001';
const AUDIO_MODEL = 'gemini-2.5-flash-preview-tts';
const FALLBACK_IMAGE_MODEL = 'gemini-2.5-flash-image';

const BIBLE_VERSIONS: Record<Language, string> = {
  ru: "Russian Synodal Translation",
  en: "King James Version (KJV)",
  es: "Reina-Valera 1960"
};

async function withCache<T>(key: string, fetcher: () => Promise<T>, persist: boolean = true): Promise<T> {
  const cached = CacheService.get<T>(key);
  if (cached) return cached;
  const result = await fetcher();
  if (persist && result !== undefined && result !== null) CacheService.set(key, result);
  return result;
}

export const getChapterText = async (bookName: string, chapter: number, lang: Language): Promise<ChapterContent> => {
  const cacheKey = `text_v5_${lang}_${bookName}_${chapter}`; 
  return withCache(cacheKey, async () => {
    const version = BIBLE_VERSIONS[lang];
    const prompt = `Provide the full text of the Bible book "${bookName}", chapter ${chapter} in the ${version}. 
    Ensure accuracy. Return strictly JSON with 'verses' array ({number: int, text: string}).`;

    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    number: { type: Type.INTEGER },
                    text: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const json = JSON.parse(response.text || "{}");
      return {
        bookName,
        chapterNumber: chapter,
        verses: Array.isArray(json.verses) ? json.verses : [],
      };
    } catch (error) {
      console.error("Error fetching text:", error);
      throw new Error("Failed to load text.");
    }
  });
};

export const generateChapterImage = async (bookName: string, chapter: number, summary?: string, isArtifact?: boolean): Promise<string | undefined> => {
  const cacheKey = `img_v4_${bookName}_${chapter}_${isArtifact ? 'art' : 'scene'}`;
  return withCache(cacheKey, async () => {
    const prompt = isArtifact 
      ? `A high-resolution, professional museum photography of an archaeological artifact related to ${bookName} ${chapter}: ${summary}. Neutral studio lighting, black background.`
      : `A cinematic, photorealistic, atmospheric ancient scene representing ${bookName} Chapter ${chapter}. ${summary}. Style: Masterpiece, 8k, golden hour lighting.`;

    try {
      const response = await ai.models.generateImages({
        model: IMAGE_MODEL,
        prompt: prompt,
        config: { numberOfImages: 1, outputMimeType: 'image/jpeg', aspectRatio: '16:9' },
      });
      const bytes = response.generatedImages?.[0]?.image?.imageBytes;
      if (bytes) return `data:image/jpeg;base64,${bytes}`;
    } catch (error) {
      try {
        const response = await ai.models.generateContent({
            model: FALLBACK_IMAGE_MODEL,
            contents: { parts: [{ text: prompt }] },
            config: { responseModalities: [Modality.IMAGE] }
        });
        const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (data) return `data:image/png;base64,${data}`;
      } catch (e) {
          console.error("Image gen failed", e);
      }
    }
    return `https://picsum.photos/seed/${bookName}_${chapter}_${isArtifact}/1280/720?grayscale`;
  });
};

export const getHistoricalContext = async (bookName: string, chapter: number, textSnippet: string, lang: Language): Promise<HistoricalContext> => {
  const cacheKey = `hist_v6_${lang}_${bookName}_${chapter}`;
  return withCache(cacheKey, async () => {
    const targetLangName = lang === 'ru' ? 'Russian' : lang === 'es' ? 'Spanish' : 'English';
    const prompt = `Analyze the historical context of "${bookName}" ch. ${chapter}.
    Text snippet: "${textSnippet.substring(0, 300)}..."
    
    Provide JSON in ${targetLangName}:
    1. 'summary': Brief summary.
    2. 'timeline': Era name.
    3. 'worldEvents': List of concurrent world events ({year, event, region}) happening in China, Rome, Americas, etc.
    4. 'location': Main location data ({name, modernName, description, coordinates: {lat, lng}, regionType}).
    5. 'artifacts': Real archaeological artifacts ({name, description, location, type}).
    6. 'archaeologicalNote': A specific fact.
    `;

    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              timeline: { type: Type.STRING },
              worldEvents: { 
                type: Type.ARRAY, 
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    year: { type: Type.STRING },
                    event: { type: Type.STRING },
                    region: { type: Type.STRING }
                  }
                } 
              },
              location: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING },
                    modernName: { type: Type.STRING },
                    description: { type: Type.STRING },
                    coordinates: { type: Type.OBJECT, properties: { lat: { type: Type.NUMBER }, lng: { type: Type.NUMBER } } },
                    regionType: { type: Type.STRING }
                }
              },
              artifacts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    location: { type: Type.STRING },
                    type: { type: Type.STRING },
                  },
                },
              },
              keyFigures: { type: Type.ARRAY, items: { type: Type.STRING } },
              culturalInsights: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING } } } },
              archaeologicalNote: { type: Type.STRING },
            },
          },
        },
      });

      const data = JSON.parse(response.text || "{}");
      // Safely construct object to ensure arrays exist
      return {
          summary: data.summary || "",
          timeline: data.timeline || "",
          worldEvents: Array.isArray(data.worldEvents) ? data.worldEvents : [],
          keyFigures: Array.isArray(data.keyFigures) ? data.keyFigures : [],
          culturalInsights: Array.isArray(data.culturalInsights) ? data.culturalInsights : [],
          artifacts: Array.isArray(data.artifacts) ? data.artifacts : [],
          location: data.location || undefined,
          archaeologicalNote: data.archaeologicalNote
      } as HistoricalContext;
    } catch (error) {
      console.error("Context fetch error:", error);
      throw new Error("Failed to load context.");
    }
  });
};

export const getVerseAnalysis = async (bookName: string, chapter: number, verse: number, text: string, lang: Language): Promise<VerseAnalysis> => {
  const cacheKey = `verse_v6_${lang}_${bookName}_${chapter}_${verse}`;
  return withCache(cacheKey, async () => {
    const targetLangName = lang === 'ru' ? 'Russian' : lang === 'es' ? 'Spanish' : 'English';
    const prompt = `Perform a deep "Linguistic Microscope" and "Cross-Era Commentary" analysis of ${bookName} ${chapter}:${verse}: "${text}".
    
    Return JSON in ${targetLangName}:
    1. 'originalLanguage': Original Hebrew/Greek text of key words.
    2. 'phonetic': Phonetic pronunciation.
    3. 'originalWordMeanings': Etymology/Meanings.
    4. 'philologyDetails': Grammar/syntax nuances.
    5. 'commentaries': Object with keys 'patristic' (4th c.), 'medieval' (Aquinas/Luther/Rashi), 'nineteenth' (Critical), 'modern' (Academic).
    6. 'crossReferences': List of references.
    `;

    try {
      const response = await ai.models.generateContent({
        model: TEXT_MODEL,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
             type: Type.OBJECT,
             properties: {
                 verseNumber: { type: Type.INTEGER },
                 originalLanguage: { type: Type.STRING },
                 phonetic: { type: Type.STRING },
                 originalWordMeanings: { type: Type.STRING },
                 philologyDetails: { type: Type.STRING },
                 commentaries: {
                     type: Type.OBJECT,
                     properties: {
                         patristic: { type: Type.STRING },
                         medieval: { type: Type.STRING },
                         nineteenth: { type: Type.STRING },
                         modern: { type: Type.STRING }
                     }
                 },
                 crossReferences: { type: Type.ARRAY, items: { type: Type.STRING }}
             }
          }
        },
      });
      const data = JSON.parse(response.text || "{}");
      return {
          verseNumber: data.verseNumber || verse,
          originalLanguage: data.originalLanguage || "",
          phonetic: data.phonetic || "",
          originalWordMeanings: data.originalWordMeanings || "",
          philologyDetails: data.philologyDetails || "",
          commentaries: data.commentaries || { patristic: "", medieval: "", nineteenth: "", modern: "" },
          crossReferences: Array.isArray(data.crossReferences) ? data.crossReferences : []
      } as VerseAnalysis;
    } catch (error) {
      console.error(error);
      throw new Error("Analysis failed.");
    }
  });
};

export const askHistorian = async (history: ChatMessage[], newMessage: string, currentContext: string, lang: Language): Promise<string> => {
    const targetLangName = lang === 'ru' ? 'Russian' : lang === 'es' ? 'Spanish' : 'English';
    const chatHistory = history.map(h => `${h.role === 'user' ? 'User' : 'Historian'}: ${h.text}`).join('\n');
    const prompt = `Role: Expert Biblical Archaeologist. Context: "${currentContext}". History: ${chatHistory}. Question: ${newMessage}. Answer in ${targetLangName}. Be scholarly but concise (max 150 words).`;

    try {
        const response = await ai.models.generateContent({ model: TEXT_MODEL, contents: prompt });
        return response.text || "Error.";
    } catch (e) { return "Connection error."; }
};

export const generateSpeech = async (text: string, lang: Language): Promise<ArrayBuffer> => {
    const targetLangName = lang === 'ru' ? 'Russian' : lang === 'es' ? 'Spanish' : 'English';
    try {
        const response = await ai.models.generateContent({
            model: AUDIO_MODEL,
            contents: `Read clearly in ${targetLangName}: ${text.substring(0, 4000)}`,
            config: { responseModalities: [Modality.AUDIO], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } },
        });
        const base64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64) throw new Error("No audio");
        const bin = atob(base64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return bytes.buffer;
    } catch (e) { throw new Error("TTS failed."); }
}
