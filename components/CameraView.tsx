import React, { useRef, useState, useEffect } from 'react';
import { Camera, Upload, RefreshCw } from 'lucide-react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onCapture }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isStreamReady, setIsStreamReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    const startCamera = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setIsStreamReady(true);
            videoRef.current?.play();
          };
        }
      } catch (err) {
        console.error("Camera access denied:", err);
        setError("Camera access denied. Please upload a photo instead.");
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      // Set canvas dimensions to match video
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Get base64 string (remove prefix for API)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        const base64 = dataUrl.split(',')[1];
        onCapture(base64);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        onCapture(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="relative h-full w-full bg-black flex flex-col items-center justify-center overflow-hidden">
      {error ? (
        <div className="text-white text-center p-6 bg-gray-900 rounded-xl m-4">
          <p className="mb-4">{error}</p>
          <label className="flex items-center justify-center space-x-2 bg-blue-600 px-6 py-3 rounded-full cursor-pointer hover:bg-blue-500 transition">
            <Upload size={20} />
            <span>Upload Photo</span>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      ) : (
        <>
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            playsInline
            muted
          />
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Overlay UI */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/60 pointer-events-none" />
          
          <div className="absolute top-6 left-0 right-0 text-center p-4 z-10">
            <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">CityLens Tour</h1>
            <p className="text-white/80 text-sm">Point at a landmark to learn its story</p>
          </div>

          <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-6 z-20">
             {/* Upload Button */}
            <label className="p-4 rounded-full bg-white/20 backdrop-blur-md hover:bg-white/30 transition cursor-pointer text-white">
              <Upload size={24} />
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>

            {/* Capture Button */}
            <button
              onClick={handleCapture}
              disabled={!isStreamReady}
              className={`w-20 h-20 rounded-full border-4 border-white flex items-center justify-center transition-transform active:scale-95 ${
                isStreamReady ? 'bg-white/20 hover:bg-white/40' : 'bg-gray-500/20 opacity-50'
              }`}
            >
              <div className="w-16 h-16 bg-white rounded-full" />
            </button>
            
            {/* Dummy Flip Button for symmetry */}
            <button className="p-4 rounded-full bg-white/20 backdrop-blur-md text-white opacity-50 cursor-not-allowed">
              <RefreshCw size={24} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CameraView;
