import { GoogleGenAI, Type } from "@google/genai";
import { VideoConfig, ScriptSegment, VideoLanguage, VideoTopic } from "../types";

// Initialize Gemini Client
// Note: API Key must be in process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const getTopicInstruction = (topic: VideoTopic, language: string): string => {
  const isVietnamese = language === 'Vietnamese';

  switch (topic) {
    case VideoTopic.PHILOSOPHY:
      return `
        ROLE: You are an inspirational writer specializing in life philosophy.
        TONE: Sincere, emotional, inspiring, and intimate. Avoid dry academic language.
        STRUCTURE:
        1. Opening: Start with a short, emotional real-life story or relatable situation. Hook the audience immediately.
        2. Body: Explain the philosophical concept clearly. CRITICAL: You MUST include a specific real-world example or personal anecdote to illustrate it.
        3. Conclusion: Summarize with a profound takeaway. End with a specific call to action or a thought-provoking question.
        ${isVietnamese ? 'Use "bạn" and "tôi" to create a connection.' : ''}
      `;
    case VideoTopic.BUDDHISM:
      return `
        ROLE: You are a knowledgeable storyteller of Buddhist teachings with a compassionate voice.
        TONE: Respectful, calm, compassionate, and solemn but accessible.
        STRUCTURE:
        1. Opening: Start with a quote from a Sutra (e.g., Dhammapada) or a short Buddhist parable related to the topic.
        2. Body: Explain the concept (e.g., Karma, Impermanence). Connect it immediately to a modern daily life situation (e.g., work stress, family).
        3. Conclusion: Gentle advice for daily practice. End with a peaceful wish.
        ${isVietnamese ? 'Use respectful Buddhist terminology but keep it understandable for laypeople.' : ''}
      `;
    case VideoTopic.BUSINESS:
      return `
        ROLE: You are a startup consultant and experienced business expert.
        TONE: Professional, direct, credible, and motivating.
        STRUCTURE:
        1. Opening: Start with a dramatic problem, a failure story, or a shocking statistic to grab attention.
        2. Body: Analyze the cause and effect. Provide a concrete solution. CRITICAL: You MUST mention specific data, a famous case study (e.g., Elon Musk, Apple), or a defined principle.
        3. Conclusion: Actionable advice. Encouraging but realistic.
      `;
    default:
      return "Create a compelling and well-structured script.";
  }
};

export const generateScript = async (config: VideoConfig): Promise<ScriptSegment[]> => {
  const model = "gemini-2.5-flash";
  
  const languagePrompt = config.language === VideoLanguage.VIETNAMESE ? "Vietnamese" : "English";
  const durationMap = {
    'Short (~1 min)': 'approximately 1 minute (about 150-180 words)',
    'Medium (~3 min)': 'approximately 3 minutes (about 400-500 words)',
    'Long (~5 min)': 'approximately 5 minutes (about 700-800 words)'
  };
  const durationPrompt = durationMap[config.duration];
  const topicInstructions = getTopicInstruction(config.topic, config.language);
  
  const prompt = `
    ${topicInstructions}

    TASK: Create a video script for a video about "${config.customTopic || config.topic}".
    LANGUAGE: ${languagePrompt}.
    TARGET DURATION: ${durationPrompt}.
    
    Structure the script into distinct scenes/segments.
    For each segment, provide:
    1. 'narration': The spoken text for the voiceover. Ensure the writing style matches the requested TONE.
    2. 'visualPrompt': A detailed English prompt for an AI image generator (like Imagen) to create a background image matching the narration.
    3. 'estimatedDuration': Estimated seconds for reading the narration.

    Output JSON format only.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              narration: { type: Type.STRING },
              visualPrompt: { type: Type.STRING },
              estimatedDuration: { type: Type.NUMBER },
            },
            required: ["narration", "visualPrompt", "estimatedDuration"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any, index: number) => ({
      ...item,
      id: `segment-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Error generating script:", error);
    throw new Error("Failed to generate script. Please try again.");
  }
};

export const refineScript = async (currentScript: ScriptSegment[], config: VideoConfig): Promise<ScriptSegment[]> => {
  const model = "gemini-2.5-flash";
  const topicInstructions = getTopicInstruction(config.topic, config.language);
  
  const scriptContent = JSON.stringify(currentScript.map(s => ({ narration: s.narration, visualPrompt: s.visualPrompt })));

  const prompt = `
    You are a strict Content Editor and "Quality Checker" AI.
    
    ${topicInstructions}

    INPUT SCRIPT:
    ${scriptContent}

    TASK: 
    Critique and rewrite the script above to strictly follow the STRUCTURE and TONE guidelines provided. 
    - If it's "Business", ensure there are specific examples/metrics. 
    - If "Philosophy", ensure there is emotional depth and stories.
    - If "Buddhism", ensure respectful terminology and sutra references.
    
    Improve the flow, remove repetitive phrases, and make the 'visualPrompt' more cinematic and specific.
    Keep the number of segments roughly the same but optimize the content.

    Output the rewritten script in the same JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              narration: { type: Type.STRING },
              visualPrompt: { type: Type.STRING },
              estimatedDuration: { type: Type.NUMBER },
            },
            required: ["narration", "visualPrompt", "estimatedDuration"]
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((item: any, index: number) => ({
      ...item,
      id: `segment-refined-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Error refining script:", error);
    throw error;
  }
};

export const generateImageForSegment = async (prompt: string, aspectRatio: "16:9" | "9:16"): Promise<string> => {
  const maxRetries = 4; // Increased retries
  let attempt = 0;

  // Adding stylistic modifiers based on best practices for consistency
  const enhancedPrompt = `${prompt}, photorealistic, cinematic lighting, high resolution, 4k, aesthetically pleasing, highly detailed`;

  while (attempt < maxRetries) {
    try {
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: enhancedPrompt,
        config: {
          numberOfImages: 1,
          aspectRatio: aspectRatio,
          outputMimeType: 'image/jpeg'
        }
      });

      const base64 = response.generatedImages?.[0]?.image?.imageBytes;
      if (!base64) throw new Error("No image generated");
      
      return `data:image/jpeg;base64,${base64}`;

    } catch (error: any) {
      const isRateLimit = 
        error.code === 429 || 
        error.status === 'RESOURCE_EXHAUSTED' || 
        (error.message && (error.message.includes('429') || error.message.includes('quota')));

      if (isRateLimit && attempt < maxRetries - 1) {
        attempt++;
        // Exponential backoff: 5s, 10s, 20s, 40s
        const delay = Math.pow(2, attempt) * 2500; 
        console.warn(`Rate limit hit. Retrying image generation in ${delay/1000}s... (Attempt ${attempt}/${maxRetries - 1})`);
        await sleep(delay);
        continue;
      }
      
      console.error("Error generating image:", error);
      break; 
    }
  }

  // Fallback if all retries fail
  return "https://picsum.photos/1280/720?grayscale"; 
};

export const generateFullAudio = async (text: string, voiceType: 'Male' | 'Female'): Promise<string> => {
    const voiceName = voiceType === 'Female' ? 'Kore' : 'Puck';

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: { parts: [{ text: text }] },
            config: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: voiceName },
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) throw new Error("No audio generated");

        const binaryString = atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        
        const wavBytes = addWavHeader(bytes, 24000, 1);
        const wavBlob = new Blob([wavBytes], { type: 'audio/wav' });
        return URL.createObjectURL(wavBlob);

    } catch (error) {
        console.error("Error generating audio:", error);
        throw error;
    }
};

function addWavHeader(samples: Uint8Array, sampleRate: number, numChannels: number) {
    const buffer = new ArrayBuffer(44 + samples.length);
    const view = new DataView(buffer);
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samples.length, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * numChannels * 2, true);
    view.setUint16(32, numChannels * 2, true);
    view.setUint16(34, 16, true);
    writeString(view, 36, 'data');
    view.setUint32(40, samples.length, true);
    const bytes = new Uint8Array(buffer);
    bytes.set(samples, 44);
    return bytes;
}

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}