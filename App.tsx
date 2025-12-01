import React, { useState } from 'react';
import { VideoConfig, VideoTopic, VideoLanguage, VideoVoice, VideoFormat, VideoDuration, ScriptSegment } from './types';
import Configuration from './components/Configuration';
import ScriptGenerator from './components/ScriptGenerator';
import AssetManager from './components/AssetManager';
import VideoPreview from './components/VideoPreview';
import { generateScript } from './services/gemini';
import { Layout, Wand2, PlayCircle, Layers } from 'lucide-react';

const App: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [config, setConfig] = useState<VideoConfig>({
    topic: VideoTopic.PHILOSOPHY,
    language: VideoLanguage.VIETNAMESE,
    voice: VideoVoice.FEMALE,
    format: VideoFormat.LANDSCAPE_16_9,
    duration: VideoDuration.SHORT,
  });

  const [script, setScript] = useState<ScriptSegment[]>([]);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [fullAudioUrl, setFullAudioUrl] = useState<string>('');
  
  const handleGenerateScript = async () => {
    setIsGeneratingScript(true);
    setCurrentStep(1);
    try {
      const generated = await generateScript(config);
      setScript(generated);
    } catch (e) {
      alert("Failed to generate script. Please check your API key or try again.");
      setCurrentStep(0);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleAssetsComplete = (updatedScript: ScriptSegment[], audioUrl: string) => {
    setScript(updatedScript);
    setFullAudioUrl(audioUrl);
    setTimeout(() => setCurrentStep(3), 1000);
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-64 bg-slate-900 text-slate-300 flex flex-col flex-none transition-all duration-300">
        <div className="p-6 flex items-center gap-3 text-white font-bold text-xl border-b border-slate-800">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <PlayCircle className="w-5 h-5 text-white" />
          </div>
          <span className="hidden lg:inline">AutoVid AI</span>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${currentStep === 0 ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}>
            <Layout className="w-5 h-5" />
            <span className="hidden lg:inline">Configuration</span>
          </div>
          <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${currentStep === 1 ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}>
            <Wand2 className="w-5 h-5" />
            <span className="hidden lg:inline">Scripting</span>
          </div>
          <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${currentStep === 2 ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}>
            <Layers className="w-5 h-5" />
            <span className="hidden lg:inline">Assets</span>
          </div>
          <div className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${currentStep === 3 ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}>
            <PlayCircle className="w-5 h-5" />
            <span className="hidden lg:inline">Preview</span>
          </div>
        </nav>

        <div className="p-6 border-t border-slate-800 text-xs text-slate-500 hidden lg:block">
           Powered by Gemini & Google Cloud
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative">
         <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
            <h1 className="text-xl font-bold text-slate-800">
                {currentStep === 0 && "Project Setup"}
                {currentStep === 1 && "Script Generation"}
                {currentStep === 2 && "Creating Assets"}
                {currentStep === 3 && "Final Review"}
            </h1>
            <div className="flex items-center gap-2">
               <div className="h-2 w-24 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-600 transition-all duration-500"
                    style={{ width: `${(currentStep + 1) * 25}%`}}
                  ></div>
               </div>
               <span className="text-sm font-medium text-slate-500">Step {currentStep + 1}/4</span>
            </div>
         </header>

         <div className="p-8 h-[calc(100vh-64px)] overflow-y-auto">
            {currentStep === 0 && (
                <Configuration 
                    config={config} 
                    onChange={setConfig} 
                    onNext={handleGenerateScript} 
                />
            )}
            
            {currentStep === 1 && (
                <ScriptGenerator 
                    script={script} 
                    isLoading={isGeneratingScript}
                    config={config}
                    onUpdateScript={setScript}
                    onRegenerate={handleGenerateScript}
                    onNext={() => setCurrentStep(2)}
                />
            )}

            {currentStep === 2 && (
                <AssetManager 
                    script={script} 
                    config={config} 
                    onAssetsComplete={handleAssetsComplete} 
                />
            )}

            {currentStep === 3 && (
                <VideoPreview 
                    script={script} 
                    audioUrl={fullAudioUrl} 
                    config={config}
                    onBack={() => setCurrentStep(1)}
                />
            )}
         </div>
      </main>
    </div>
  );
};

export default App;