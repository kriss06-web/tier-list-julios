import React from 'react';
import { VideoItem } from '../types';
import { X, ExternalLink, Play, ArrowDown, ArrowUpRight, Film } from 'lucide-react';

interface VideoDetailModalProps {
  item: VideoItem | null;
  currentRankLabel?: string | null;
  availableRanks: Array<{ id: string; label: string; color: string }>;
  onClose: () => void;
  onPlaceInRank: (item: VideoItem, rankId: string | null) => void;
}

export const VideoDetailModal: React.FC<VideoDetailModalProps> = ({
  item,
  currentRankLabel,
  availableRanks,
  onClose,
  onPlaceInRank,
}) => {
  if (!item) return null;

  return (
    <div
      id="video-detail-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden space-y-4 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 pb-0">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-md bg-red-600/20 border border-red-500/30 text-red-400">
              <Film className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold text-slate-300">
              Détails de la miniature
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Thumbnail Preview / Video Player Embed */}
        <div className="px-4">
          <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-slate-800 shadow-inner group">
            {item.id && !item.isCustom ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${item.id}`}
                title={item.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            ) : (
              <img
                src={item.maxResThumbnailUrl || item.thumbnailUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>

        {/* Video Info */}
        <div className="px-4 space-y-2">
          <h2 className="text-base font-bold text-white leading-snug">
            {item.title}
          </h2>
          <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-slate-300 font-semibold">{item.author || 'Julios'}</span>
              {currentRankLabel ? (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2 py-0.5 rounded font-bold">
                  Actuellement Rang {currentRankLabel}
                </span>
              ) : (
                <span className="bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                  Non classée
                </span>
              )}
            </div>
            {item.youtubeUrl && (
              <a
                href={item.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-red-400 hover:text-red-300 font-medium hover:underline"
              >
                <span>Voir sur YouTube</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Quick Assign Buttons */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-800 space-y-2">
          <p className="text-xs font-semibold text-slate-300">
            Classer rapidement dans un rang :
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {availableRanks.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  onPlaceInRank(item, r.id);
                  onClose();
                }}
                className="py-2 px-1 rounded-lg text-xs font-black text-center transition-all hover:scale-105 shadow-sm cursor-pointer"
                style={{ backgroundColor: r.color, color: '#000000' }}
              >
                Rang {r.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              onPlaceInRank(item, null);
              onClose();
            }}
            className="w-full py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer mt-2"
          >
            <ArrowDown className="w-3.5 h-3.5" />
            <span>Retirer de la Tier List (remettre en réserve)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
