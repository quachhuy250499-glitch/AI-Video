import React, { useRef, useState, useEffect } from 'react';
import { ScriptSegment, VideoConfig } from '../types';
import { Play, Pause, Download, Share2, Youtube, MonitorPlay, Rewind } from 'lucide-react';

interface VideoPreviewProps {
  script: ScriptSegment[];
  audioUrl: string;
  config: VideoConfig;
  onBack: () => void;
}

const VideoPreview: React.FC<VideoPreviewProps> = ({ script, audioUrl, config, onBack }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState(0);

  // Calculate segment start times based on estimated duration proportional to total audio length
  // Since we have one audio file but discrete segments with "estimated" durations, we need to map them.
  // In a real app, we would use alignment data (timestamps) from the TTS engine or separate audio files.
  // Here we approximate: Total Audio Duration * (Segment Est / Total Est)
  const [segmentTimings, setSegmentTimings] = useState<number[]>([]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.onloadedmetadata = () => {
        const totalAudioDuration = audioRef.current?.duration || 1;
        setDuration(totalAudioDuration);
        
        const totalEst = script.reduce((acc, s) => acc + s.estimatedDuration, 0);
        let accumulated = 0;
        const timings = script.map(s => {
           const start = accumulated;
           // Distribute actual audio duration based on estimated weights
           const actualDuration = (s.estimatedDuration / totalEst) * totalAudioDuration;
           accumulated += actualDuration;
           return start;
        });
        setSegmentTimings(timings);
      };
    }
  }, [script, audioUrl]);

  useEffect(() => {
    // Find current image based on time
    if (segmentTimings.length > 0) {
        let index = segmentTimings.findIndex(t => t > currentTime);
        if (index === -1) index = segmentTimings.length; 
        setCurrentSegmentIndex(Math.max(0, index - 1));
    }
  }, [currentTime, segmentTimings]);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if(audioRef.current) audioRef.current.currentTime = 0;
  };

  const formatTime = (time: number) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec.toString().padStart(2, '0')}`;
  };

  const currentSegment = script[currentSegmentIndex] || script[0];
  const isPortrait = config.format === '9:16';

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-6xl mx-auto w-full">
      <div className="flex-none mb-6 flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Final Preview</h2>
           <p className="text-slate-500">Your video is ready. Review and publish.</p>
        </div>
        <div className="flex gap-3">
             <button onClick={onBack} className="text-slate-500 hover:text-slate-800 px-4 py-2 text-sm font-medium">
                Back to Edit
             </button>
             <button className="bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-700 transition-colors shadow-sm" onClick={() => alert("Simulating upload to YouTube...")}>
                <Youtube className="w-4 h-4" /> Publish to YouTube
             </button>
             <button className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-sm" onClick={() => alert("Simulating export to Drive...")}>
                <Download className="w-4 h-4" /> Export MP4
             </button>
        </div>
      </div>

      <div className="flex-grow flex flex-col lg:flex-row gap-6 overflow-hidden">
        {/* Player Container */}
        <div className="flex-1 bg-black rounded-xl overflow-hidden relative shadow-2xl flex flex-col justify-center items-center group">
           
           {/* Video Canvas */}
           <div 
             className={`relative transition-all duration-300 ${isPortrait ? 'h-full aspect-[9/16]' : 'w-full aspect-[16/9]'} bg-black`}
           >
              {script.map((seg, idx) => (
                  <img
                    key={seg.id}
                    src={seg.imageUrl}
                    alt={seg.visualPrompt}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${idx === currentSegmentIndex ? 'opacity-100' : 'opacity-0'}`}
                  />
              ))}
              
              {/* Captions Overlay (Simulated) */}
              <div className="absolute bottom-10 left-0 right-0 px-8 text-center">
                 <p className="inline-block bg-black/60 text-white px-3 py-1 rounded text-lg font-medium shadow-sm backdrop-blur-sm">
                   {currentSegment.narration}
                 </p>
              </div>
           </div>

           {/* Controls Overlay */}
           <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
               <div className="flex items-center gap-4 text-white">
                   <button onClick={togglePlay} className="hover:text-blue-400 transition-colors">
                       {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
                   </button>
                   <span className="text-sm font-mono">{formatTime(currentTime)} / {formatTime(duration)}</span>
                   
                   <input 
                      type="range" 
                      min="0" 
                      max={duration} 
                      value={currentTime} 
                      onChange={(e) => {
                          const t = parseFloat(e.target.value);
                          if(audioRef.current) audioRef.current.currentTime = t;
                          setCurrentTime(t);
                      }}
                      className="flex-grow h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-blue-500 [&::-webkit-slider-thumb]:rounded-full"
                   />
               </div>
           </div>

           <audio 
             ref={audioRef} 
             src={audioUrl} 
             onTimeUpdate={handleTimeUpdate} 
             onEnded={handleEnded}
           />
        </div>

        {/* Scene List Sidebar */}
        <div className="w-full lg:w-80 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50">
                <h3 className="font-semibold text-slate-700">Scene Breakdown</h3>
            </div>
            <div className="flex-grow overflow-y-auto p-2 space-y-2 custom-scrollbar">
                {script.map((seg, idx) => (
                    <div 
                        key={seg.id}
                        onClick={() => {
                            if(audioRef.current && segmentTimings[idx] !== undefined) {
                                audioRef.current.currentTime = segmentTimings[idx];
                                audioRef.current.play();
                                setIsPlaying(true);
                            }
                        }}
                        className={`p-2 rounded-lg flex gap-3 cursor-pointer transition-colors ${idx === currentSegmentIndex ? 'bg-blue-50 border border-blue-200' : 'hover:bg-slate-50 border border-transparent'}`}
                    >
                        <div className="w-16 h-10 bg-slate-200 rounded overflow-hidden flex-shrink-0">
                            {seg.imageUrl ? (
                                <img src={seg.imageUrl} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">N/A</div>
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-500 mb-0.5">Scene {idx + 1}</p>
                            <p className="text-sm text-slate-800 truncate">{seg.narration}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPreview;