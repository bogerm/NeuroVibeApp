import { GoogleGenAI, Type } from "@google/genai";
import { CognitiveProfile, MemoryPalace, ReadingDrill } from "../types";

// Helper to get a fresh client instance. 
// Crucial for picking up the API key after user selection.
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const MODEL_NAME = "gemini-3-pro-preview";
const IMAGE_MODEL_NAME = "gemini-3-pro-image-preview";

export const generateCognitiveProfile = async (
  answers: { name: string; learningPref: string; hobbies: string }
): Promise<CognitiveProfile> => {
  const ai = getAiClient();
  
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Analyze the user based on these inputs:
      Name: ${answers.name}
      Learning Preference: ${answers.learningPref}
      Hobbies/Interests: ${answers.hobbies}
      
      Generate a cognitive profile JSON with a deduced learning style (one of: visual, auditory, kinesthetic, reading/writing), 3 key cognitive strengths, 2 potential weaknesses, and a short bio.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          learningStyle: { type: Type.STRING, enum: ["visual", "auditory", "kinesthetic", "reading/writing"] },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
          bio: { type: Type.STRING }
        },
        required: ["name", "learningStyle", "strengths", "weaknesses", "bio"]
      }
    }
  });

  if (!response.text) throw new Error("No response from Gemini");
  return JSON.parse(response.text) as CognitiveProfile;
};

export const generateMemoryPalace = async (
  topic: string,
  profile: CognitiveProfile
): Promise<MemoryPalace> => {
  const ai = getAiClient();
  const prompt = `Create a memory palace for the topic: "${topic}".
  Tailor the imagery to a "${profile.learningStyle}" learner who enjoys: "${profile.bio}".
  Generate 5 distinct stations. For each station, provide a vivid location, a bizarre mental image representing a key concept of the topic, and the concept association.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          stations: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                location: { type: Type.STRING },
                imagery: { type: Type.STRING },
                association: { type: Type.STRING }
              },
              required: ["id", "location", "imagery", "association"]
            }
          }
        },
        required: ["topic", "stations"]
      }
    }
  });

  if (!response.text) throw new Error("No response from Gemini");
  const data = JSON.parse(response.text);
  
  return {
    id: Date.now().toString(),
    createdAt: Date.now(),
    topic: data.topic,
    stations: data.stations
  };
};

export const generateReadingDrill = async (
  text: string
): Promise<ReadingDrill> => {
  const ai = getAiClient();
  const prompt = `Analyze this text: "${text.substring(0, 1000)}..."
  Create 3 multiple-choice comprehension questions based on the text.
  Return a JSON object with the questions, options, and the index of the correct answer (0-3).`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswerIndex: { type: Type.INTEGER }
              },
              required: ["question", "options", "correctAnswerIndex"]
            }
          }
        },
        required: ["questions"]
      }
    }
  });

  if (!response.text) throw new Error("No response from Gemini");
  const data = JSON.parse(response.text);

  return {
    id: Date.now().toString(),
    textSnippet: text.substring(0, 200) + "...",
    questions: data.questions,
    createdAt: Date.now()
  };
};

export const generateStationImage = async (
  description: string,
  size: '1K' | '2K' | '4K'
): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: IMAGE_MODEL_NAME,
    contents: {
      parts: [
        {
          text: `A surreal, vivid digital art visualization of a memory palace station: ${description}. High quality, detailed, atmospheric.`
        }
      ]
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: size
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("No image generated by Gemini");
};