import { GoogleGenAI, Type, Schema } from "@google/genai";
import { CountryData, QuizChallenge } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Schema for Country Details matching Geography Textbook curriculum
const countrySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING },
    capital: { type: Type.STRING },
    population: { type: Type.STRING, description: "Approximate population formatted (e.g. 5170만 명)" },
    language: { type: Type.STRING },
    description: { type: Type.STRING, description: "A summary focusing on geography, topography, and location characteristics." },
    funFact: { type: Type.STRING },
    climate: { type: Type.STRING, description: "Köppen climate classification and description (e.g. '서안 해양성 기후 (Cfb)', '열대 사바나 (Aw)')." },
    religion: { type: Type.STRING, description: "Major religions based on cultural geography." },
    agriculture: { type: Type.STRING, description: "Major crops and farming types (e.g. Rice farming, Wheat, Livestock, Plantation)." },
    resources: { type: Type.STRING, description: "Key mineral and energy resources (e.g. Iron ore, Petroleum)." },
  },
  required: ["name", "capital", "population", "language", "description", "funFact", "climate", "religion", "agriculture", "resources"],
};

// Schema for Quiz Challenge
const quizSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    riddle: { type: Type.STRING, description: "A riddle describing a country based on its climate, industry, or physical geography features." },
    targetCountry: { type: Type.STRING, description: "The English name of the country matching standard maps." },
    hint: { type: Type.STRING, description: "A hint related to a famous landmark or geographical fact." },
    explanation: { type: Type.STRING, description: "An educational explanation of why this country matches the riddle, referencing geography concepts." },
  },
  required: ["riddle", "targetCountry", "hint", "explanation"],
};

export const fetchCountryDetails = async (countryName: string): Promise<CountryData | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide geographical analysis for ${countryName} suitable for a high school 'World Geography' student in Korea.
      Focus on:
      1. Climate classification (Köppen).
      2. Major agriculture and livestock (e.g. Rice vs Wheat, Cattle vs Sheep).
      3. Religious and cultural background.
      4. Major natural resources.
      Output must be in Korean.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: countrySchema,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as CountryData;
    }
    return null;
  } catch (error) {
    console.error("Error fetching country details:", error);
    return null;
  }
};

export const generateQuizChallenge = async (): Promise<QuizChallenge | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: "Generate a 'World Geography' quiz riddle. Focus on climate zones, unique landforms (karst, glacial, volcanic), or major economic resources. The targetCountry must be a valid English country name. The riddle, hint, and explanation must be in Korean.",
      config: {
        responseMimeType: "application/json",
        responseSchema: quizSchema,
        temperature: 1.0,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as QuizChallenge;
    }
    return null;
  } catch (error) {
    console.error("Error generating quiz:", error);
    return null;
  }
};