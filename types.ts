export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface LandmarkData {
  name: string;
  description: string;
  historyText: string;
  sources: GroundingChunk[];
  audioBase64?: string;
  image: string; // Base64 of the captured image
}

export enum AppState {
  CAMERA = 'CAMERA',
  ANALYZING = 'ANALYZING',
  RESULT = 'RESULT',
  ERROR = 'ERROR'
}

export interface AnalysisError {
  message: string;
}
