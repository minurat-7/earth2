export interface CountryData {
  name: string;
  capital: string;
  population: string;
  language: string;
  description: string;
  funFact: string;
  // Geography Textbook Specific Fields
  climate: string;       // e.g., "열대 우림 기후 (Af)", "지중해성 기후 (Cs)"
  religion: string;      // e.g., "이슬람교 (수니파)", "크리스트교 (가톨릭)"
  agriculture: string;   // e.g., "쌀, 플랜테이션(커피, 고무)", "밀, 기업적 방목"
  resources: string;     // e.g., "석유, 천연가스", "철광석, 석탄"
}

export interface QuizChallenge {
  riddle: string;
  targetCountry: string; // The name of the country the user needs to find
  hint: string;
  explanation: string; // Educational explanation based on geography concepts
}

export enum AppMode {
  EXPLORE = 'EXPLORE',
  QUIZ = 'QUIZ',
}

// GeoJSON types for the globe
export interface GeoJsonFeature {
  type: string;
  properties: {
    ADMIN: string; // Country name usually found here
    ISO_A3: string;
    [key: string]: any;
  };
  geometry: any;
}