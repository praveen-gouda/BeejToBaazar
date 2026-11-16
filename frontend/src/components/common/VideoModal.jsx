import React from 'react';
import { X, Play, Clock, Eye, ShieldCheck, ShoppingBag, ExternalLink, Globe } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function VideoModal() {
  const { activeVideo, setActiveVideo, setActiveTab } = useAuth();
  if (!activeVideo) return null;

  const videoId = activeVideo.videoId || (activeVideo.youtubeUrl ? activeVideo.youtubeUrl.split('v=')[1] : null);
  const youtubeUrl = activeVideo.youtubeUrl || (videoId ? `https://www.youtube.com/watch?v=${videoId}` : '#');
  const embedUrl = videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0` : activeVideo.embedUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:px-6 border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2 sm:gap-3 truncate">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-agri-500/20 text-agri-400 border border-agri-500/30 shrink-0">
              {activeVideo.category}
            </span>
            <span className="text-xs text-slate-300 font-semibold truncate flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-agri-400 shrink-0" />
              <span className="truncate">{activeVideo.channel || activeVideo.speaker}</span>
            </span>
          </div>

          <button
            onClick={() => setActiveVideo(null)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0 ml-2"
            aria-label="Close video player"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real Responsive YouTube Video Player */}
        <div className="relative aspect-video w-full bg-black">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={activeVideo.title}
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-center p-6 text-white">
              <Play className="w-12 h-12 text-agri-400 mb-2" />
              <p className="text-sm font-semibold">Playing on YouTube</p>
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 px-4 py-2 rounded-xl bg-agri-600 hover:bg-agri-700 text-white font-bold text-xs inline-flex items-center gap-1.5"
              >
                <span>Open in YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>

        {/* Video Details & Actions */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto bg-slate-900">
          <div>
            <h3 className="text-base sm:text-xl font-bold text-white mb-2 font-display leading-snug">
              {activeVideo.title}
            </h3>
            
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1 font-semibold text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-agri-400" />
                {activeVideo.channel || activeVideo.speaker}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {activeVideo.duration}
              </span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                {activeVideo.views}
              </span>
              <span className="flex items-center gap-1 text-slate-300 bg-slate-800 px-2 py-0.5 rounded-md">
                <Globe className="w-3 h-3 text-slate-400" />
                {activeVideo.language}
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
            {activeVideo.summary}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-slate-800">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition shadow-sm"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Watch on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
              </a>

              <button
                onClick={() => {
                  setActiveVideo(null);
                  setActiveTab('products');
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-agri-600 hover:bg-agri-500 text-white font-bold text-xs transition shadow-glow"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>View Agri Store Cures</span>
              </button>
            </div>

            <button
              onClick={() => setActiveVideo(null)}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              Close Player
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
