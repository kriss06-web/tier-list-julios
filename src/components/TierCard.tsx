import React, { useState } from 'react';
import { VideoItem } from '../types';
import { ExternalLink, MoreVertical, Play, ArrowDown, X } from 'lucide-react';

interface TierCardProps {
  item: VideoItem;
  sourceRankId?: string | null; // null if unranked
  onSelectVideo?: (item: VideoItem) => void;
  onQuickMove?: (item: VideoItem, targetRankId: string | null) => void;
  availableRanks?: Array<{ id: string; label: string; color: string }>;
  isCompact?: boolean;
}

export const TierCard: React.FC<TierCardProps> = ({
  item,
  sourceRankId = null,
  onSelectVideo,
  onQuickMove,
  availableRanks = [],
  isCompact = false,
}) => {
  const [imgSrc, setImgSrc] = useState<string>(item.thumbnailUrl);
  const [showMenu, setShowMenu] = useState(false);

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({
        itemId: item.id,
        sourceRankId: sourceRankId,
      })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleImageError = () => {
    // If hqdefault failed or maxres failed, try hqdefault fallback
    if (!imgSrc.includes('hqdefault.jpg') && item.thumbnailUrl) {
      setImgSrc(item.thumbnailUrl);
    } else {
      setImgSrc(`https://i.ytimg.com/vi/${item.id}/hqdefault.jpg`);
    }
  };

  return (
    <div
      id={`tier-item-${item.id}`}
      draggable={true}
      onDragStart={handleDragStart}
      className={`group relative select-none rounded-md overflow-hidden bg-slate-900 border border-slate-700/80 hover:border-amber-400/80 shadow-sm hover:shadow-lg transition-all duration-150 cursor-grab active:cursor-grabbing flex-shrink-0 ${
        isCompact ? 'w-24 h-14' : 'w-28 sm:w-32 h-16 sm:h-20'
      }`}
      title={item.title}
    >
      {/* Thumbnail image */}
      <img
        src={imgSrc}
        alt={item.title}
        referrerPolicy="no-referrer"
        onError={handleImageError}
        className="w-full h-full object-cover pointer-events-none transition-transform duration-200 group-hover:scale-105"
        loading="lazy"
      />

      {/* Hover Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-1">
        <div className="flex justify-between items-start">
          {item.isCustom ? (
            <span className="text-[9px] bg-sky-500/90 text-white font-bold px-1 rounded uppercase tracking-wider">
              Perso
            </span>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-0.5">
            {onQuickMove && availableRanks.length > 0 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMenu(!showMenu);
                }}
                className="w-5 h-5 rounded bg-black/70 hover:bg-slate-700 text-white flex items-center justify-center cursor-pointer transition-colors"
                title="Déplacer vers..."
              >
                <MoreVertical className="w-3 h-3" />
              </button>
            )}

            {item.youtubeUrl && (
              <a
                href={item.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="w-5 h-5 rounded bg-red-600/90 hover:bg-red-500 text-white flex items-center justify-center cursor-pointer transition-colors"
                title="Regarder sur YouTube"
              >
                <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
              </a>
            )}
          </div>
        </div>

        {/* Video Title snippet & Click trigger */}
        <div
          className="cursor-pointer"
          onClick={() => onSelectVideo && onSelectVideo(item)}
        >
          <p className="text-[10px] text-white font-medium line-clamp-2 leading-tight drop-shadow-md">
            {item.title}
          </p>
        </div>
      </div>

      {/* Quick Move Context Menu Popover */}
      {showMenu && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu(false);
          }}
        >
          <div
            className="bg-slate-900 border border-slate-700 rounded-xl p-4 max-w-xs w-full shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-semibold text-slate-300">Placer la vidéo dans :</span>
              <button
                onClick={() => setShowMenu(false)}
                className="text-slate-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-white font-medium line-clamp-2">{item.title}</p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {availableRanks.map((r) => (
                <button
                  key={r.id}
                  onClick={() => {
                    if (onQuickMove) onQuickMove(item, r.id);
                    setShowMenu(false);
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-bold text-left flex items-center gap-2 transition-all cursor-pointer ${
                    sourceRankId === r.id
                      ? 'ring-2 ring-white opacity-90'
                      : 'hover:brightness-110'
                  }`}
                  style={{ backgroundColor: r.color, color: '#000' }}
                >
                  <span className="w-5 h-5 rounded-full bg-black/20 flex items-center justify-center text-[10px] font-black">
                    {r.label}
                  </span>
                  <span className="truncate">Rang {r.label}</span>
                </button>
              ))}

              {sourceRankId !== null && (
                <button
                  onClick={() => {
                    if (onQuickMove) onQuickMove(item, null);
                    setShowMenu(false);
                  }}
                  className="col-span-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                  <span>Remettre dans la réserve</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
