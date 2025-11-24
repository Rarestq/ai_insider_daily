import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// NOTE: In a real production app, this key should be proxied via a backend.
// We are following the strict instruction to use process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isAiBusiness: {
      type: Type.BOOLEAN,
      description: "True if the content is about AI business, trends, or strategy. False if it is a pure code tutorial, generic news, or unrelated.",
    },
    score: {
      type: Type.NUMBER,
      description: "A score from 0 to 10 based on depth, novelty, and business value. 0 is low value/spam, 10 is groundbreaking insight.",
    },
    chineseSummary: {
      type: Type.STRING,
      description: "A comprehensive summary of the content in Chinese (approx 150 words).",
    },
    oneSentenceSummary: {
      type: Type.STRING,
      description: "A punchy, one-sentence summary in Chinese.",
    },
    keyInsights: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3 distinct key insights or takeaways from the article in Chinese.",
    },
    goldenQuote: {
      type: Type.STRING,
      description: "The most impactful quote from the text (translated to Chinese if necessary).",
    },
    category: {
      type: Type.STRING,
      enum: ["Business", "Trend", "Deep Dive", "Other"],
      description: "The category of the content.",
    },
  },
  required: ["isAiBusiness", "score", "chineseSummary", "oneSentenceSummary", "keyInsights", "goldenQuote", "category"],
};

export const analyzeContent = async (
  title: string,
  content: string
): Promise<AnalysisResult> => {
  const model = "gemini-2.5-flash";
  const prompt = `
    Analyze the following article/content. 
    Title: ${title}
    Content Snippet: ${content.substring(0, 8000)}
    
    Your goal is to identify high-quality "AI Business & Insights" content.
    Strictly filter out:
    - Pure code tutorials (e.g., "How to install PyTorch", "React code snippets").
    - Low-effort news summaries.
    - Marketing fluff.

    Scoring Criteria:
    - 8-10: Deep strategic analysis, exclusive interviews, major trend shifts.
    - 5-7: Good reporting, standard business news.
    - 0-4: Tutorials, clickbait, irrelevant.

    Return the result in JSON format matching the schema.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisResult;
    }
    throw new Error("Empty response from Gemini");
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback for error cases
    return {
      isAiBusiness: false,
      score: 0,
      chineseSummary: "Analysis Failed",
      oneSentenceSummary: "Error",
      keyInsights: [],
      goldenQuote: "",
      category: "Other",
    };
  }
};

export const generateArticleIllustration = async (
  summary: string
): Promise<string | undefined> => {
  const model = "gemini-2.5-flash-image";
  const prompt = `A bright, vibrant, fun, pop-art style illustration representing the concept of "${summary}". Minimal text, clean lines, high contrast.`;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  } catch (error) {
    console.warn("Gemini Image Generation Failed:", error);
    return undefined;
  }
  return undefined;
};