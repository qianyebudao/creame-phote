import React, { useState } from 'react';
import { AppState, LandmarkData } from './types';
import CameraView from './components/CameraView';
import ResultView from './components/ResultView';
import LoadingOverlay from './components/LoadingOverlay';
import { identifyLandmark, getLandmarkHistory, generateSpeech } from './services/geminiService';

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.CAMERA);
  const [landmarkData, setLandmarkData] = useState<LandmarkData | null>(null);
  const [loadingStatus, setLoadingStatus] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleCapture = async (base64Image: string) => {
    setAppState(AppState.ANALYZING);
    setErrorMsg(null);

    try {
      // Step 1: Identify
      setLoadingStatus("Identifying landmark...");
      const identification = await identifyLandmark(base64Image);
      
      if (identification.name === "Unknown Location") {
          // Soft failure handling could go here, but we pass it through
          // Maybe just don't do history if unknown? 
          // For now, we proceed but the history might be generic.
      }

      // Step 2: History & Search
      setLoadingStatus(`Exploring history of ${identification.name}...`);
      const history = await getLandmarkHistory(identification.name);

      // Step 3: Audio
      setLoadingStatus("Generating audio guide...");
      const audioBase64 = await generateSpeech(history.text);

      setLandmarkData({
        name: identification.name,
        description: identification.description,
        historyText: history.text,
        sources: history.sources,
        audioBase64: audioBase64,
        image: base64Image
      });
      
      setAppState(AppState.RESULT);

    } catch (error: any) {
      console.error("Pipeline failed:", error);
      setErrorMsg(error.message || "Something went wrong. Please try again.");
      setAppState(AppState.CAMERA); // Or an error state
      
      // Temporary simple alert for error
      alert(`Error: ${error.message || "Unknown error occurred"}`);
    }
  };

  const resetApp = () => {
    setAppState(AppState.CAMERA);
    setLandmarkData(null);
    setErrorMsg(null);
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-black text-white font-sans">
      {appState === AppState.CAMERA && (
        <CameraView onCapture={handleCapture} />
      )}

      {appState === AppState.ANALYZING && (
        <>
            {/* Show a blurred version of the last capture if possible, 
                but since we pass base64 up, the camera unmounts. 
                We'll just show the loading overlay on top of black for now. */}
             <LoadingOverlay status={loadingStatus} />
        </>
      )}

      {appState === AppState.RESULT && landmarkData && (
        <ResultView data={landmarkData} onReset={resetApp} />
      )}
    </div>
  );
}
