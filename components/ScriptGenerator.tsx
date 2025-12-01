import React, { useState } from 'react';
import { ScriptSegment, VideoConfig } from '../types';
import { Wand2, RefreshCw, CheckCircle, Edit3, Image as ImageIcon, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { refineScript } from '../services/gemini';

interface ScriptGeneratorProps {
  script: ScriptSegment[];
  isLoading: boolean;
  config: VideoConfig; // Added config to pass to refineScript
  onUpdateScript: (newScript: ScriptSegment[]) => void;
  onRegenerate: () => void;
  onNext: () => void;
}

const ScriptGenerator: React.FC<ScriptGeneratorProps> = ({
  script,
  isLoading,
  config,
  onUpdateScript,
  onRegenerate,
  onNext,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isRefining, setIsRefining] = useState(false);

  const handleTextChange = (id: string, field: 'narration' | 'visualPrompt', value: string) => {
    const updated = script.map((seg) =>
      seg.id === id ? { ...seg, [field]: value } : seg
    );
    onUpdateScript(updated);
  };

  const handleRefine = async () => {
    setIsRefining(true);
    try {
      const refined = await refineScript(script, config);
      onUpdateScript(refined);
    } catch (e) {
      alert("Could not refine script. Please try again.");
    } finally {
      setIsRefining(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <h3 className="text-xl font-semibold text-slate-700">Drafting Content...</h3>
        <p className="text-slate-500 mt-2">Applying storytelling principles and structural guidelines.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] flex flex-col">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-none mb-4">
        <div className="flex justify-between items-center mb-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Script Editor</h2>
            <p className="text-slate-500 text-sm">Review the AI-generated narrative. Use "Auto-Refine" to improve flow and tone.</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleRefine}
              disabled={isRefining}
              className="bg-purple-100 text-purple-700 hover:bg-purple-200 px-4 py-2 rounded-lg border border-purple-200 flex items-center gap-2 text-sm font-medium transition-colors disabled:opacity-50"
            >
              {isRefining ? (
                <span className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              Auto-Refine
            </button>
             <button
              onClick={onRegenerate}
              className="text-slate-600 hover:text-blue-600 px-4 py-2 rounded-lg border border-slate-300 hover:border-blue-300 flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" /> Retry
            </button>
            <button
              onClick={onNext}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold shadow-sm transition-transform active:scale-95 flex items-center gap-2"
            >
              Approve <CheckCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto custom-scrollbar space-y-4 pr-2 pb-2">
        {script.map((segment, index) => (
          <div
            key={segment.id}
            className={`bg-white rounded-lg border transition-all ${
              editingId === segment.id ? 'border-blue-500 ring-1 ring-blue-500 shadow-md' : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            <div className="p-4">
              <div className="flex justify-between items-start mb-3">
                <span className="bg-slate-100 text-slate-600 text-xs font-bold px-2 py-1 rounded uppercase tracking-wide">
                  Scene {index + 1} • ~{segment.estimatedDuration}s
                </span>
                <button
                  onClick={() => setEditingId(editingId === segment.id ? null : segment.id)}
                  className="text-slate-400 hover:text-blue-600 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Narration */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1">
                    <Wand2 className="w-3 h-3" /> Narration (Voiceover)
                  </label>
                  {editingId === segment.id ? (
                    <textarea
                      value={segment.narration}
                      onChange={(e) => handleTextChange(segment.id, 'narration', e.target.value)}
                      className="w-full h-32 p-3 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-100 outline-none"
                    />
                  ) : (
                    <div className="prose prose-sm text-slate-800 bg-slate-50 p-3 rounded-md border border-slate-100 min-h-[5rem]">
                      <ReactMarkdown>{segment.narration}</ReactMarkdown>
                    </div>
                  )}
                </div>

                {/* Visual Prompt */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-2 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> Visual Prompt (Image Gen)
                  </label>
                  {editingId === segment.id ? (
                    <textarea
                      value={segment.visualPrompt}
                      onChange={(e) => handleTextChange(segment.id, 'visualPrompt', e.target.value)}
                      className="w-full h-32 p-3 text-sm border border-slate-300 rounded-md focus:ring-2 focus:ring-purple-100 outline-none font-mono text-xs"
                    />
                  ) : (
                    <div className="text-sm text-slate-600 bg-purple-50 p-3 rounded-md border border-purple-100 min-h-[5rem] italic">
                      "{segment.visualPrompt}"
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScriptGenerator;