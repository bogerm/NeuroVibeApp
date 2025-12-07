import { GoogleGenAI, Type } from "@google/genai";
import { CognitiveProfile, MemoryPalace, ReadingDrill } from "../types";

// Helper to get a fresh client instance.
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const MODEL_NAME = "gemini-2.5-flash";

export const generateCognitiveProfile = async (
  inputs: { 
    name: string; 
    readingAnswers: string; 
    selfExplanation: string; 
    preferences: string 
  }
): Promise<CognitiveProfile> => {
  const ai = getAiClient();
  
  const systemPrompt = `You are a cognitive psychologist and reading-comprehension expert.
Analyze the user's responses and generate a concise **Cognitive Profile**.

The output MUST be **valid JSON only**, following this schema exactly:

{
  "processing_style": "context-first | detail-first | topic-jumper | linear",
  "detail_tolerance": "low | medium | high",
  "prefers": ["visual", "story-based", "structured", "examples", ...],
  "reading_behavior": {
    "summary_length": "short | medium | long",
    "jumping_behavior": "none | mild | frequent",
    "compression_quality": 0.0
  },
  "recommended_strategies": [
    "memory_palace",
    "narrative_encoding",
    "chunking",
    "visual_maps",
    "gradual_speed_increase"
  ]
}
`;

  const userPrompt = `User reading answers:
${inputs.readingAnswers}

User self-explanation:
${inputs.selfExplanation || "None provided."}

User stated preferences:
${inputs.preferences || "None provided."}

Infer the user's cognitive tendencies.
Do NOT include any explanation outside of the JSON object.
Return ONLY the JSON object.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: userPrompt,
    config: {
      systemInstruction: systemPrompt,
      responseMimeType: "application/json",
      // We rely on the prompt instructions for the schema to ensure flexibility in the enum values
    }
  });

  if (!response.text) throw new Error("No response from Gemini");
  
  const rawData = JSON.parse(response.text);

  // Map the new detailed schema to the legacy fields for app compatibility
  const learningStyle = rawData.processing_style === 'detail-first' ? 'reading/writing' : 
                        rawData.processing_style === 'topic-jumper' ? 'kinesthetic' :
                        rawData.prefers.includes('visual') ? 'visual' : 'auditory';

  const bio = `A ${rawData.processing_style} thinker who prefers ${rawData.prefers.join(', ')}. Detail tolerance is ${rawData.detail_tolerance}.`;

  return {
    name: inputs.name,
    ...rawData,
    // Compatibility mapping
    learningStyle: learningStyle,
    strengths: rawData.recommended_strategies.slice(0, 3),
    weaknesses: [
      rawData.detail_tolerance === 'low' ? 'Low detail tolerance' : null,
      rawData.reading_behavior.jumping_behavior === 'frequent' ? 'Frequent focus shifting' : null
    ].filter(Boolean) as string[],
    bio: bio
  };
};

export const generateMemoryPalace = async (
  topic: string,
  profile: CognitiveProfile
): Promise<MemoryPalace> => {
  const ai = getAiClient();
  
  const prompt = `You are an expert in memory palaces and cognitive learning design.
Create a personalized memory palace for the user based on their cognitive profile.

The output MUST be **STRICT JSON** matching this schema:

{
  "palace_theme": "string",
  "locations": [
    {
      "id": "unique_string_identifier",
      "name": "string",
      "concept": "string",
      "visual": "string",
      "story_link": "string"
    }
  ]
}

Rules:
- Use 5 to 9 locations.
- Make visuals vivid, emotional, and weird (this increases memorability).
- Personalize the theme according to the user's profile and preferences.
- Connect each location with a short story-like transition ("story_link").

User cognitive profile:
${JSON.stringify(profile, null, 2)}

Topic / content to memorize:
${topic}

Return **only** the JSON object.
No commentary.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
    }
  });

  if (!response.text) throw new Error("No response from Gemini");
  const data = JSON.parse(response.text);
  
  // Map the strict JSON response to the app's MemoryPalace interface
  const stations = data.locations.map((loc: any, index: number) => ({
    id: index, // Ensure numeric ID for local compatibility
    location: loc.name,
    imagery: loc.visual,
    association: loc.concept,
    storyLink: loc.story_link
  }));

  return {
    id: Date.now().toString(),
    createdAt: Date.now(),
    topic: data.palace_theme, // Use the generated theme as the main topic or combine with input
    stations: stations
  };
};

export const generateReadingDrill = async (
  text: string,
  profile: CognitiveProfile
): Promise<ReadingDrill> => {
  const ai = getAiClient();
  const minutes = 5; // Target duration
  
  const prompt = `You are a speed-reading and comprehension coach.
Design a personalized reading drill for the user based on their cognitive profile.

The output MUST be **valid JSON only**, following this schema exactly:

{
  "recommended_wpm": number,
  "presentation_mode": "rsvp" | "chunked" | "paragraph",
  "chunks": [
    {
      "id": number,
      "text": "string"
    }
  ],
  "questions": [
    {
      "id": number,
      "type": "open" | "multiple_choice",
      "question": "string",
      "options": ["A", "B", "C", "D"] | null,
      "correct_answer_index": number | null
    }
  ]
}

Guidelines:
- Choose recommended_wpm based on cognitive profile.
- Break the text into 6–12 chunks depending on density.
- Mix main-idea and detail-oriented questions.
- Keep multiple-choice optional; include only when appropriate.
- Total drill duration target: ~${minutes} minutes.

User cognitive profile:
${JSON.stringify(profile, null, 2)}

Text to train on:
"""
${text.substring(0, 4000)}
"""

Return ONLY the JSON object with no explanation.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      // Schema is implicitly defined by the prompt instructions
    }
  });

  if (!response.text) throw new Error("No response from Gemini");
  const data = JSON.parse(response.text);

  // Construct textSnippet from chunks if available, or fallback to original text
  let combinedText = text.substring(0, 200) + "...";
  if (data.chunks && Array.isArray(data.chunks)) {
    combinedText = data.chunks.map((c: any) => c.text).join('\n\n');
  }

  // Map questions to ensure compatibility
  const mappedQuestions = data.questions.map((q: any) => ({
    id: q.id,
    type: q.type,
    question: q.question,
    options: q.options,
    correctAnswerIndex: q.correct_answer_index ?? 0 // Default for robustness if null
  }));

  return {
    id: Date.now().toString(),
    textSnippet: combinedText,
    questions: mappedQuestions,
    chunks: data.chunks,
    recommendedWpm: data.recommended_wpm,
    presentationMode: data.presentation_mode,
    createdAt: Date.now()
  };
};

export const generatePracticeText = async (
  difficulty: string,
  interests: string
): Promise<string> => {
  const ai = getAiClient();
  const prompt = `Generate a short, engaging reading passage (approx 200 words) tailored for a ${difficulty} level reader.
  Base the topic on one of these interests if possible, or general knowledge: "${interests}".
  The text should be educational, coherent, and suitable for testing reading comprehension.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
  });

  if (!response.text) throw new Error("No text generated");
  return response.text;
};

export const generateStationImage = async (description: string): Promise<string> => {
  const ai = getAiClient();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { text: `Act as a professional cognitive psychologist designed to maximize memory retention. Create a vivid, surreal, and mnemonically sticky image visualization for: ${description}. Use the method of loci principles (exaggerated size, humor, absurdity). Digital art style.` }
      ]
    }
  });

  if (response.candidates && response.candidates[0].content.parts) {
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }
  
  throw new Error("No image generated");
};