import React from 'react';
import { VideoConfig, VideoTopic, VideoLanguage, VideoVoice, VideoFormat, VideoDuration } from '../types';
import { Settings, Film, Globe, Mic, Clock, MonitorPlay, Sparkles } from 'lucide-react';

interface ConfigurationProps {
  config: VideoConfig;
  onChange: (newConfig: VideoConfig) => void;
  onNext: () => void;
}

const Configuration: React.FC<ConfigurationProps> = ({ config, onChange, onNext }) => {
  
  const updateField = (field: keyof VideoConfig, value: any) => {
    onChange({ ...config, [field]: value });
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-sm border border-slate-200 animate-fade-in-up">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Configure Your AI Video</h2>
        <p className="text-slate-500">Select a topic. Our <span className="text-blue-600 font-semibold">Gemini Content Engine</span> will craft a structured, emotional, and credible script.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Topic Section */}
        <div className="space-y-4">
          <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2">
            <Settings className="w-4 h-4" /> Topic Category
          </label>
          <div className="grid grid-cols-1 gap-3">
            {Object.values(VideoTopic).map((topic) => (
              <button
                key={topic}
                onClick={() => updateField('topic', topic)}
                className={`p-4 rounded-lg border text-left transition-all relative ${
                  config.topic === topic
                    ? 'border-blue-500 bg-blue-50 text-blue-700 shadow-sm ring-1 ring-blue-500'
                    : 'border-slate-200 hover:border-blue-300 hover:bg-slate-50'
                }`}
              >
                <div className="font-semibold">{topic}</div>
                {config.topic === topic && (
                    <div className="text-xs mt-1 text-blue-600 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> 
                        {topic === VideoTopic.BUDDHISM && "Uses Sutra quotes & parables"}
                        {topic === VideoTopic.BUSINESS && "Uses case studies & data"}
                        {topic === VideoTopic.PHILOSOPHY && "Uses emotional storytelling"}
                    </div>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Other Settings */}
        <div className="space-y-6">
          {/* Language */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
              <Globe className="w-4 h-4" /> Language
            </label>
            <div className="flex gap-4">
              {Object.values(VideoLanguage).map((lang) => (
                <button
                  key={lang}
                  onClick={() => updateField('language', lang)}
                  className={`flex-1 py-2 px-4 rounded-md border text-sm font-medium transition-colors ${
                    config.language === lang
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Voice */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
              <Mic className="w-4 h-4" /> Voice Style
            </label>
            <div className="flex gap-4">
              {Object.values(VideoVoice).map((voice) => (
                <button
                  key={voice}
                  onClick={() => updateField('voice', voice)}
                  className={`flex-1 py-2 px-4 rounded-md border text-sm font-medium transition-colors ${
                    config.voice === voice
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {voice}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-1 italic">
              AI will adapt tone (e.g., "Compassionate" for Buddhism, "Confident" for Business).
            </p>
          </div>

          {/* Format */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
              <MonitorPlay className="w-4 h-4" /> Format
            </label>
            <div className="flex gap-4">
              {Object.values(VideoFormat).map((format) => (
                <button
                  key={format}
                  onClick={() => updateField('format', format)}
                  className={`flex-1 py-2 px-4 rounded-md border text-sm font-medium transition-colors ${
                    config.format === format
                      ? 'bg-slate-800 text-white border-slate-800'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-slate-400'
                  }`}
                >
                  {format}
                </button>
              ))}
            </div>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4" /> Target Duration
            </label>
            <select
              value={config.duration}
              onChange={(e) => updateField('duration', e.target.value)}
              className="w-full p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            >
              {Object.values(VideoDuration).map((duration) => (
                <option key={duration} value={duration}>
                  {duration}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-10 flex justify-end">
        <button
          onClick={onNext}
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold shadow-md transition-transform active:scale-95 flex items-center gap-2"
        >
          Generate Script <Film className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Configuration;