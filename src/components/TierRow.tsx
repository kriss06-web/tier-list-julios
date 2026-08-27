import React, { useState } from 'react';
import { TierRank, VideoItem } from '../types';
import { TierCard } from './TierCard';
import { 
  ChevronUp, 
  ChevronDown, 
  Settings2, 
  Trash2, 
  RotateCcw,
  Plus
} from 'lucide-react';

interface TierRowProps {
  rank: TierRank;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onEditRank: () => void;
  onDeleteRank: () => void;
  onClearRank: () => void;
  onDropItem: (itemId: string, sourceRankId: string | null, targetRankId: string) => void;
  onSelectVideo: (item: VideoItem) => void;
  onQuickMove: (item: VideoItem, targetRankId: string | null) => void;
  availableRanks: Array<{ id: string; label: string; color: string }>;
  isCompact?: boolean;
}

export const TierRow: React.FC<TierRowProps> = ({
  rank,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onEditRank,
  onDeleteRank,
  onClearRank,
  onDropItem,
  onSelectVideo,
  onQuickMove,
  availableRanks,
  isCompact = false,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    // Only remove if leaving this container
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    try {
      const rawData = e.dataTransfer.getData('application/json');
      if (!rawData) return;
      const data = JSON.parse(rawData);
      if (data && data.itemId) {
        onDropItem(data.itemId, data.sourceRankId, rank.id);
      }
    } catch (err) {
      console.error('Failed to parse drag data', err);
    }
  };

  return (
    <div
      id={`tier-row-${rank.id}`}
      className={`group flex items-stretch border-b border-slate-800 bg-slate-950/70 transition-colors ${
        isDragOver ? 'bg-amber-500/10 ring-2 ring-amber-400/50' : ''
      }`}
    >
      {/* Left Tier Header / Label */}
      <div
        className="w-24 sm:w-32 min-h-[72px] sm:min-h-[88px] flex flex-col items-center justify-center p-2 text-center select-none relative shadow-md transition-transform flex-shrink-0"
        style={{
          backgroundColor: rank.color,
          color: rank.textColor || '#000000',
        }}
      >
        <span
          className="font-black text-xl sm:text-2xl tracking-wider leading-none break-words max-w-full drop-shadow-xs"
          title={`Rang ${rank.label}`}
        >
          {rank.label}
        </span>
        <span className="text-[10px] font-bold opacity-75 mt-1">
          {rank.items.length} {rank.items.length <= 1 ? 'vidéo' : 'vidéos'}
        </span>

        {/* Quick Edit button on label */}
        <button
          onClick={onEditRank}
          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 p-1 rounded bg-black/20 hover:bg-black/40 text-current transition-opacity cursor-pointer"
          title="Modifier le nom ou la couleur"
        >
          <Settings2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Center Thumbnails Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`flex-1 flex flex-wrap items-center content-start gap-2 p-2 sm:p-2.5 min-h-[72px] sm:min-h-[88px] transition-colors ${
          isDragOver ? 'bg-amber-950/20' : ''
        }`}
      >
        {rank.items.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center py-4 text-slate-500 text-xs font-medium italic border-2 border-dashed border-slate-800/80 rounded-lg">
            Glisse des miniatures ici pour le rang {rank.label}
          </div>
        ) : (
          rank.items.map((item) => (
            <TierCard
              key={item.id}
              item={item}
              sourceRankId={rank.id}
              onSelectVideo={onSelectVideo}
              onQuickMove={onQuickMove}
              availableRanks={availableRanks}
              isCompact={isCompact}
            />
          ))
        )}
      </div>

      {/* Right Row Actions & Ordering Controls */}
      <div className="w-10 sm:w-12 bg-slate-900 border-l border-slate-800/80 flex flex-col items-center justify-center gap-1 p-1 flex-shrink-0">
        <button
          onClick={onMoveUp}
          disabled={isFirst}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:hover:bg-transparent transition-colors cursor-pointer"
          title="Monter ce rang"
        >
          <ChevronUp className="w-4 h-4" />
        </button>

        <button
          onClick={onEditRank}
          className="p-1 rounded text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition-colors cursor-pointer"
          title="Configurer le rang"
        >
          <Settings2 className="w-3.5 h-3.5" />
        </button>

        {rank.items.length > 0 && (
          <button
            onClick={onClearRank}
            className="p-1 rounded text-slate-400 hover:text-amber-400 hover:bg-slate-800 transition-colors cursor-pointer"
            title="Vider ce rang (remettre dans la réserve)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          onClick={onDeleteRank}
          className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
          title="Supprimer ce rang"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onMoveDown}
          disabled={isLast}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-20 disabled:hover:bg-transparent transition-colors cursor-pointer"
          title="Descendre ce rang"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
