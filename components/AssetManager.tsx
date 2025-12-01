import React, { useEffect } from 'react';
import { ScriptSegment, VideoConfig } from '../types';
import { generateImageForSegment, generateFullAudio } from '../services/gemini';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface AssetManagerProps {
  script: ScriptSegment[];
  config: VideoConfig;
  onAssetsComplete: (updatedScript: ScriptSegment[], audioUrl: string) => void;
}

const AssetManager: React.FC<AssetManagerProps> = ({ script, config, onAssetsComplete }) => {
  const [logs, setLogs] = React.useState<string[]>([]);
  const [progress, setProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const generateAssets = async () => {
      try {
        const addLog = (msg: string) => {
           if (isMounted) setLogs(prev => [...prev, msg]);
        };

        addLog("Initializing asset generation pipeline...");
        
        // 1. Generate Audio (Full narration for better flow)
        // Concatenate all narration text
        const fullNarration = script.map(s => s.narration).join(' ... '); // Pause marker
        addLog(`Synthesizing voiceover (${config.voice} - ${config.language})...`);
        
        const audioUrl = await generateFullAudio(fullNarration, config.voice as 'Male' | 'Female');
        addLog("Voiceover synthesis complete.");
        setProgress(30);

        // 2. Generate Images
        const updatedScript = [...script];
        const aspectRatio = config.format;
        const totalImages = updatedScript.length;

        for (let i = 0; i < totalImages; i++) {
          const segment = updatedScript[i];
          addLog(`Generating image for scene ${i + 1}/${totalImages}...`);
          
          try {
             const imageUrl = await generateImageForSegment(segment.visualPrompt, aspectRatio as "16:9" | "9:16");
             updatedScript[i] = { ...segment, imageUrl };
          } catch (e) {
             addLog(`Failed to generate image for scene ${i+1}, using placeholder.`);
             updatedScript[i] = { ...segment, imageUrl: 'https://picsum.photos/1280/720' };
          }
          
          setProgress(30 + Math.round(((i + 1) / totalImages) * 70));
          
          // Add a proactive delay to respect rate limits (429 prevention)
          // Waiting 3 seconds between requests + time taken for generation
          if (i < totalImages - 1) {
             await new Promise(r => setTimeout(r, 3000));
          }
        }

        addLog("All assets generated successfully.");
        if (isMounted) {
            onAssetsComplete(updatedScript, audioUrl);
        }

      } catch (err: any) {
        if (isMounted) setError(err.message || "Unknown error occurred during asset generation.");
      }
    };

    generateAssets();

    return () => { isMounted = false; };
  }, []); // Run once on mount

  return (
    <div className="max-w-2xl mx-auto mt-10">
      <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                {error ? <AlertCircle className="text-red-500" /> : <Loader2 className="animate-spin text-blue-500" />}
                {error ? "Generation Failed" : "Producing Video Assets"}
            </h3>
            <span className="text-sm font-mono font-medium text-slate-500">{progress}%</span>
        </div>
        
        <div className="h-2 bg-slate-100 w-full">
            <div 
                className={`h-full transition-all duration-500 ease-out ${error ? 'bg-red-500' : 'bg-blue-500'}`} 
                style={{ width: `${progress}%` }}
            ></div>
        </div>

        <div className="p-6 h-64 overflow-y-auto font-mono text-sm bg-slate-900 text-green-400">
            {logs.map((log, i) => (
                <div key={i} className="mb-1 flex gap-2">
                    <span className="opacity-50">[{new Date().toLocaleTimeString()}]</span>
                    <span>{log}</span>
                </div>
            ))}
            {error && (
                <div className="text-red-400 mt-2 font-bold">Error: {error}</div>
            )}
            {!error && progress === 100 && (
                <div className="text-white mt-2 font-bold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-500" /> Pipeline finished. Redirecting to preview...
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AssetManager;