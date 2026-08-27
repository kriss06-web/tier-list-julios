import React, { useState, useMemo } from 'react';
import { VideoItem } from '../types';
import { TierCard } from './TierCard';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  LayoutGrid, 
  Layers, 
  HelpCircle,
  Sparkles,
  Inbox
} from 'lucide-react';

interface ThumbnailBankProps {
  unrankedItems: VideoItem[];
  allVideos: VideoItem[];
  rankedVideoIds: Set<string>;
  onDropToBank: (itemId: string, sourceRankId: string | null) => void;
  onSelectVideo: (item: VideoItem) => void;
  onQuickMove: (item: VideoItem, targetRankId: string | null) => void;
  availableRanks: Array<{ id: string; label: string; color: string }>;
}

export const ThumbnailBank: React.FC<ThumbnailBankProps> = ({
  unrankedItems,
  allVideos,
  rankedVideoIds,
  onDropToBank,
  onSelectVideo,
  onQuickMove,
  availableRanks,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'unranked' | 'all' | 'ranked'>('unranked');
  const [sortOrder, setSortOrder] = useState<'default' | 'az' | 'za'>('default');
  const [isCompact, setIsCompact] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Filter and sort items based on state
  const displayedItems = useMemo(() => {
    let list: VideoItem[] = [];

    if (filterMode === 'unranked') {
      list = unrankedItems;
    } else if (filterMode === 'ranked') {
      list = allVideos.filter((v) => rankedVideoIds.has(v.id));
    } else {
      list = allVideos;
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter((v) => v.title.toLowerCase().includes(q));
    }

    if (sortOrder === 'az') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortOrder === 'za') {
      return [...list].sort((a, b) => b.title.localeCompare(a.title));
    }

    return list;
  }, [unrankedItems, allVideos, rankedVideoIds, filterMode, searchTerm, sortOrder]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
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
        onDropToBank(data.itemId, data.sourceRankId);
      }
    } catch (err) {
      console.error('Failed to parse drag data', err);
    }
  };

  return (
    <div
      id="thumbnail-bank-container"
      className="bg-slate-900 border border-slate-800 rounded-xl shadow-xl overflow-hidden mt-6"
    >
      {/* Header with Search & Filters */}
      <div className="p-3 sm:p-4 bg-slate-900/90 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-red-950/60 border border-red-800/40 text-red-400">
            <Inbox className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Réserve de Miniatures</span>
              <span className="bg-slate-800 text-slate-300 text-xs px-2 py-0.5 rounded-full font-semibold border border-slate-700">
                {displayedItems.length} {displayedItems.length <= 1 ? 'miniature' : 'miniatures'}
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Glisse les miniatures ci-dessous dans les rangs de ton choix
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Search Box */}
          <div className="relative min-w-[200px]">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une vidéo..."
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 text-xs"
            />
          </div>

          {/* Filter Status */}
          <div className="flex bg-slate-950/80 border border-slate-700 p-0.5 rounded-lg">
            <button
              onClick={() => setFilterMode('unranked')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                filterMode === 'unranked'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Non classées ({unrankedItems.length})
            </button>
            <button
              onClick={() => setFilterMode('all')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Toutes ({allVideos.length})
            </button>
            <button
              onClick={() => setFilterMode('ranked')}
              className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                filterMode === 'ranked'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Classées ({rankedVideoIds.size})
            </button>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-1 bg-slate-950/80 border border-slate-700 px-2 py-1 rounded-lg">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'default' | 'az' | 'za')}
              aria-label="Trier les miniatures"
              className="bg-transparent text-slate-200 text-xs outline-none cursor-pointer"
            >
              <option value="default" className="bg-slate-900 text-white">Ordre chaîne</option>
              <option value="az" className="bg-slate-900 text-white">Titre A → Z</option>
              <option value="za" className="bg-slate-900 text-white">Titre Z → A</option>
            </select>
          </div>

          {/* Size toggle */}
          <button
            onClick={() => setIsCompact(!isCompact)}
            className="p-1.5 bg-slate-950/80 hover:bg-slate-800 border border-slate-700 rounded-lg text-slate-300 transition-colors cursor-pointer"
            title={isCompact ? "Mode normal" : "Mode compact"}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Thumbnails Container & Drop Target */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`p-4 min-h-[160px] max-h-[460px] overflow-y-auto transition-colors flex flex-wrap content-start gap-2.5 ${
          isDragOver ? 'bg-amber-950/20 ring-2 ring-amber-400/50' : 'bg-slate-950/50'
        }`}
      >
        {displayedItems.length === 0 ? (
          <div className="w-full py-12 text-center text-slate-400">
            {searchTerm ? (
              <p className="text-sm">Aucune vidéo ne correspond à "{searchTerm}"</p>
            ) : filterMode === 'unranked' ? (
              <div className="space-y-1">
                <p className="text-sm font-semibold text-emerald-400">🎉 Bravo ! Toutes les miniatures ont été classées !</p>
                <p className="text-xs text-slate-500">Tu peux exporter ta Tier List en image ou ajuster tes rangs.</p>
              </div>
            ) : (
              <p className="text-sm">Aucune miniature à afficher.</p>
            )}
          </div>
        ) : (
          displayedItems.map((item) => (
            <TierCard
              key={item.id}
              item={item}
              sourceRankId={null}
              onSelectVideo={onSelectVideo}
              onQuickMove={onQuickMove}
              availableRanks={availableRanks}
              isCompact={isCompact}
            />
          ))
        )}
      </div>

      {/* Footer tips */}
      <div className="px-4 py-2 bg-slate-900/60 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          <span>Astuce : Glisse-dépose une miniature vers un rang ou clique dessus pour voir les options</span>
        </span>
        <span>Chaîne YouTube officielle @Julios-rpg</span>
      </div>
    </div>
  );
};
