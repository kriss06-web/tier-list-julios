import React, { useState, useEffect, useRef, useMemo } from 'react';
import { TierRank, VideoItem } from './types';
import { INITIAL_VIDEOS, DEFAULT_RANKS, COLOR_PALETTE } from './data/defaultData';
import { Header } from './components/Header';
import { TierRow } from './components/TierRow';
import { ThumbnailBank } from './components/ThumbnailBank';
import { RankEditorModal } from './components/RankEditorModal';
import { VideoDetailModal } from './components/VideoDetailModal';
import { AddCustomModal } from './components/AddCustomModal';
import { toPng } from 'html-to-image';
import confetti from 'canvas-confetti';
import { PlusCircle, Sparkles, AlertCircle, Info, ExternalLink } from 'lucide-react';

const STORAGE_KEY = 'julios_rpg_tierlist_v3';

export default function App() {
  const [title, setTitle] = useState<string>('Tier List des Miniatures - Julios RPG');
  const [ranks, setRanks] = useState<TierRank[]>(DEFAULT_RANKS);
  const [allVideos, setAllVideos] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [unrankedItems, setUnrankedItems] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [isExporting, setIsExporting] = useState(false);

  // Modals state
  const [editingRank, setEditingRank] = useState<TierRank | null>(null);
  const [isRankModalOpen, setIsRankModalOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [isAddCustomOpen, setIsAddCustomOpen] = useState(false);

  const tierListRef = useRef<HTMLDivElement>(null);

  // Load from LocalStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.ranks && Array.isArray(parsed.ranks)) {
          // Filter out any obsolete shorts that might have been saved in rank items
          const validIds = new Set(INITIAL_VIDEOS.map((v) => v.id));
          const cleanedRanks = parsed.ranks.map((r: TierRank) => ({
            ...r,
            items: r.items.filter((item: VideoItem) => validIds.has(item.id) || item.isCustom),
          }));
          setRanks(cleanedRanks);
        }
        if (parsed.title) {
          setTitle(parsed.title);
        }
        if (parsed.allVideos && Array.isArray(parsed.allVideos)) {
          // Merge initial videos with any custom added videos
          const customVideos = parsed.allVideos.filter((v: VideoItem) => v.isCustom);
          const merged = [...INITIAL_VIDEOS, ...customVideos];
          setAllVideos(merged);
        }
        if (parsed.unrankedItems && Array.isArray(parsed.unrankedItems)) {
          const validIds = new Set(INITIAL_VIDEOS.map((v) => v.id));
          const cleanedUnranked = parsed.unrankedItems.filter(
            (item: VideoItem) => validIds.has(item.id) || item.isCustom
          );
          // Also add any new initial videos that are not yet ranked or unranked
          const alreadyTrackedIds = new Set([
            ...cleanedUnranked.map((i: VideoItem) => i.id),
            ...(parsed.ranks || []).flatMap((r: TierRank) => r.items.map((i: VideoItem) => i.id)),
          ]);
          const missingInitials = INITIAL_VIDEOS.filter((v) => !alreadyTrackedIds.has(v.id));
          setUnrankedItems([...cleanedUnranked, ...missingInitials]);
        }
      }
    } catch (e) {
      console.warn('Failed to load saved tierlist state', e);
    }
  }, []);

  // Save to LocalStorage on changes
  useEffect(() => {
    try {
      const stateToSave = {
        title,
        ranks,
        allVideos,
        unrankedItems,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.warn('Failed to save tierlist state', e);
    }
  }, [title, ranks, allVideos, unrankedItems]);

  // Set of ranked video IDs
  const rankedVideoIds = useMemo(() => {
    const ids = new Set<string>();
    for (const rank of ranks) {
      for (const item of rank.items) {
        ids.add(item.id);
      }
    }
    return ids;
  }, [ranks]);

  const rankedCount = rankedVideoIds.size;
  const totalCount = allVideos.length;

  // Check if user just classified all thumbnails
  const prevRankedCountRef = useRef(rankedCount);
  useEffect(() => {
    if (rankedCount === totalCount && totalCount > 0 && prevRankedCountRef.current < totalCount) {
      // Trigger celebratory confetti
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
    prevRankedCountRef.current = rankedCount;
  }, [rankedCount, totalCount]);

  // Handler: Drop item to rank
  const handleDropItemToRank = (
    itemId: string,
    sourceRankId: string | null,
    targetRankId: string
  ) => {
    // Find item
    let itemToMove: VideoItem | undefined;

    if (sourceRankId === null) {
      itemToMove = unrankedItems.find((i) => i.id === itemId) || allVideos.find((i) => i.id === itemId);
      if (!itemToMove) return;
      // Remove from unranked
      setUnrankedItems((prev) => prev.filter((i) => i.id !== itemId));
    } else {
      const sourceRank = ranks.find((r) => r.id === sourceRankId);
      itemToMove = sourceRank?.items.find((i) => i.id === itemId);
      if (!itemToMove) {
        itemToMove = allVideos.find((i) => i.id === itemId);
      }
    }

    if (!itemToMove) return;

    // Update ranks: remove from all other ranks if exists, add to targetRank
    setRanks((prevRanks) =>
      prevRanks.map((r) => {
        if (r.id === targetRankId) {
          // Add if not already in target rank
          const exists = r.items.some((i) => i.id === itemId);
          if (exists) return r;
          return { ...r, items: [...r.items, itemToMove!] };
        } else {
          // Remove from other ranks
          return { ...r, items: r.items.filter((i) => i.id !== itemId) };
        }
      })
    );
  };

  // Handler: Drop item back to unranked bank
  const handleDropItemToBank = (itemId: string, sourceRankId: string | null) => {
    let itemToMove: VideoItem | undefined = allVideos.find((i) => i.id === itemId);
    if (!itemToMove) return;

    // Remove from all ranks
    setRanks((prevRanks) =>
      prevRanks.map((r) => ({
        ...r,
        items: r.items.filter((i) => i.id !== itemId),
      }))
    );

    // Add back to unranked if not present
    setUnrankedItems((prev) => {
      if (prev.some((i) => i.id === itemId)) return prev;
      return [...prev, itemToMove!];
    });
  };

  // Quick move directly to target rank or bank
  const handleQuickMove = (item: VideoItem, targetRankId: string | null) => {
    if (targetRankId === null) {
      handleDropItemToBank(item.id, null);
    } else {
      handleDropItemToRank(item.id, null, targetRankId);
    }
  };

  // Rank management handlers
  const handleAddRank = () => {
    setEditingRank(null);
    setIsRankModalOpen(true);
  };

  const handleEditRank = (rank: TierRank) => {
    setEditingRank(rank);
    setIsRankModalOpen(true);
  };

  const handleSaveRank = (rankData: { label: string; color: string; textColor: string }) => {
    if (editingRank) {
      // Update existing rank
      setRanks((prev) =>
        prev.map((r) =>
          r.id === editingRank.id
            ? { ...r, label: rankData.label, color: rankData.color, textColor: rankData.textColor }
            : r
        )
      );
    } else {
      // Create new rank at top or bottom
      const newRank: TierRank = {
        id: `rank-${Date.now()}`,
        label: rankData.label,
        color: rankData.color,
        textColor: rankData.textColor,
        items: [],
      };
      setRanks((prev) => [...prev, newRank]);
    }
  };

  const handleDeleteRank = (rankId: string) => {
    const rankToDelete = ranks.find((r) => r.id === rankId);
    if (rankToDelete && rankToDelete.items.length > 0) {
      // Return items to bank
      setUnrankedItems((prev) => {
        const newItems = [...prev];
        for (const item of rankToDelete.items) {
          if (!newItems.some((i) => i.id === item.id)) {
            newItems.push(item);
          }
        }
        return newItems;
      });
    }
    setRanks((prev) => prev.filter((r) => r.id !== rankId));
  };

  const handleClearRank = (rankId: string) => {
    const targetRank = ranks.find((r) => r.id === rankId);
    if (!targetRank) return;

    setUnrankedItems((prev) => {
      const newItems = [...prev];
      for (const item of targetRank.items) {
        if (!newItems.some((i) => i.id === item.id)) {
          newItems.push(item);
        }
      }
      return newItems;
    });

    setRanks((prev) =>
      prev.map((r) => (r.id === rankId ? { ...r, items: [] } : r))
    );
  };

  const handleMoveRankUp = (index: number) => {
    if (index <= 0) return;
    setRanks((prev) => {
      const copy = [...prev];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  const handleMoveRankDown = (index: number) => {
    if (index >= ranks.length - 1) return;
    setRanks((prev) => {
      const copy = [...prev];
      const temp = copy[index + 1];
      copy[index + 1] = copy[index];
      copy[index] = temp;
      return copy;
    });
  };

  // Reset all ranked items back to bank
  const handleResetItems = () => {
    if (window.confirm('Voulez-vous vraiment remettre toutes les miniatures dans la réserve ?')) {
      setRanks((prev) => prev.map((r) => ({ ...r, items: [] })));
      setUnrankedItems(allVideos);
    }
  };

  // Randomize all thumbnails across ranks for fun
  const handleRandomize = () => {
    if (ranks.length === 0) return;
    const shuffled = [...allVideos].sort(() => 0.5 - Math.random());
    const newRanks = ranks.map((r) => ({ ...r, items: [] as VideoItem[] }));

    shuffled.forEach((item, index) => {
      const targetRankIndex = index % ranks.length;
      newRanks[targetRankIndex].items.push(item);
    });

    setRanks(newRanks);
    setUnrankedItems([]);
  };

  // Add custom video
  const handleAddCustomVideo = (video: VideoItem) => {
    setAllVideos((prev) => [video, ...prev]);
    setUnrankedItems((prev) => [video, ...prev]);
  };

  // Export Tierlist as PNG
  const handleExportImage = async () => {
    if (!tierListRef.current) return;
    setIsExporting(true);

    try {
      // Add slight delay for image loading
      await new Promise((resolve) => setTimeout(resolve, 200));

      const dataUrl = await toPng(tierListRef.current, {
        cacheBust: true,
        backgroundColor: '#090d16',
        pixelRatio: 2,
      });

      const link = document.createElement('a');
      link.download = `tierlist-julios-rpg-${new Date().toISOString().slice(0, 10)}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Export failed', err);
      alert('Impossible d\'exporter l\'image. Vérifiez que toutes les miniatures sont accessibles.');
    } finally {
      setIsExporting(false);
    }
  };

  const availableRanksList = useMemo(() => {
    return ranks.map((r) => ({ id: r.id, label: r.label, color: r.color }));
  }, [ranks]);

  // Find currently selected video rank label
  const selectedVideoRankLabel = useMemo(() => {
    if (!selectedVideo) return null;
    for (const rank of ranks) {
      if (rank.items.some((i) => i.id === selectedVideo.id)) {
        return rank.label;
      }
    }
    return null;
  }, [selectedVideo, ranks]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-red-500 selection:text-white">
      {/* Header */}
      <Header
        title={title}
        onTitleChange={setTitle}
        totalVideos={totalCount}
        rankedCount={rankedCount}
        onExport={handleExportImage}
        onResetItems={handleResetItems}
        onAddRank={handleAddRank}
        onAddCustomVideo={() => setIsAddCustomOpen(true)}
        onRandomize={handleRandomize}
        isExporting={isExporting}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-4">
        {/* Tier List Grid (Exportable Element) */}
        <div
          ref={tierListRef}
          id="tierlist-grid"
          className="bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden"
        >
          {/* Watermark / Header when exported */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 px-4 py-2.5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <h2 className="text-sm font-bold text-white tracking-wide uppercase">
                {title}
              </h2>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              Chaîne YouTube @Julios-rpg
            </span>
          </div>

          {/* Tier Rows */}
          {ranks.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-3">
              <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
              <p className="text-sm font-semibold">Aucun rang configuré.</p>
              <button
                onClick={handleAddRank}
                className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Créer un premier rang (S, A, B, etc.)</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {ranks.map((rank, index) => (
                <TierRow
                  key={rank.id}
                  rank={rank}
                  isFirst={index === 0}
                  isLast={index === ranks.length - 1}
                  onMoveUp={() => handleMoveRankUp(index)}
                  onMoveDown={() => handleMoveRankDown(index)}
                  onEditRank={() => handleEditRank(rank)}
                  onDeleteRank={() => handleDeleteRank(rank.id)}
                  onClearRank={() => handleClearRank(rank.id)}
                  onDropItem={handleDropItemToRank}
                  onSelectVideo={setSelectedVideo}
                  onQuickMove={handleQuickMove}
                  availableRanks={availableRanksList}
                />
              ))}
            </div>
          )}

          {/* Add Rank row at bottom */}
          <div className="p-2 bg-slate-950/40 border-t border-slate-800/80 flex items-center justify-center">
            <button
              onClick={handleAddRank}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800/80 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ajouter un rang supplémentaire</span>
            </button>
          </div>
        </div>

        {/* Thumbnail Bank / Reserve */}
        <ThumbnailBank
          unrankedItems={unrankedItems}
          allVideos={allVideos}
          rankedVideoIds={rankedVideoIds}
          onDropToBank={handleDropItemToBank}
          onSelectVideo={setSelectedVideo}
          onQuickMove={handleQuickMove}
          availableRanks={availableRanksList}
        />
      </main>

      {/* Modals */}
      <RankEditorModal
        rank={editingRank}
        isOpen={isRankModalOpen}
        onClose={() => {
          setIsRankModalOpen(false);
          setEditingRank(null);
        }}
        onSave={handleSaveRank}
        onDelete={handleDeleteRank}
      />

      <VideoDetailModal
        item={selectedVideo}
        currentRankLabel={selectedVideoRankLabel}
        availableRanks={availableRanksList}
        onClose={() => setSelectedVideo(null)}
        onPlaceInRank={handleQuickMove}
      />

      <AddCustomModal
        isOpen={isAddCustomOpen}
        onClose={() => setIsAddCustomOpen(false)}
        onAddVideo={handleAddCustomVideo}
      />
    </div>
  );
}
