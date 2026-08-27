import React from 'react';
import { 
  Download, 
  RotateCcw, 
  Shuffle, 
  PlusCircle, 
  ImagePlus, 
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Tv
} from 'lucide-react';

interface HeaderProps {
  title: string;
  onTitleChange: (newTitle: string) => void;
  totalVideos: number;
  rankedCount: number;
  onExport: () => void;
  onResetItems: () => void;
  onAddRank: () => void;
  onAddCustomVideo: () => void;
  onRandomize: () => void;
  isExporting: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  onTitleChange,
  totalVideos,
  rankedCount,
  onExport,
  onResetItems,
  onAddRank,
  onAddCustomVideo,
  onRandomize,
  isExporting,
}) => {
  const percentComplete = Math.round((rankedCount / (totalVideos || 1)) * 100);

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
        {/* Top Channel Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 flex items-center justify-center p-0.5 shadow-lg shadow-red-500/20">
              <div className="w-full h-full bg-slate-950 rounded-full flex items-center justify-center">
                <Tv className="w-5 h-5 text-red-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                  <span className="bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 bg-clip-text text-transparent">
                    Julios RPG
                  </span>
                  <span className="text-slate-400 font-medium text-sm">Tier List Maker</span>
                </h1>
                <a
                  href="https://www.youtube.com/@Julios-rpg/videos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-red-400 hover:text-red-300 bg-red-950/60 hover:bg-red-900/60 border border-red-800/60 px-2 py-0.5 rounded-full transition-colors font-medium"
                  title="Ouvrir la chaîne YouTube de Julios"
                >
                  <span>@Julios-rpg</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <p className="text-xs text-slate-400">
                Classe toutes les miniatures des vidéos de Julios RPG en rangs S, A, B, C, D
              </p>
            </div>
          </div>

          {/* Stats badge */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-800/90 border border-slate-700/60 rounded-lg px-3 py-1.5 flex items-center gap-3 text-xs">
              <div>
                <span className="text-slate-400">Classées: </span>
                <span className="font-semibold text-emerald-400">{rankedCount}</span>
                <span className="text-slate-500"> / {totalVideos}</span>
              </div>
              <div className="w-20 bg-slate-700 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300 rounded-full"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
              <span className="text-slate-300 font-medium">{percentComplete}%</span>
            </div>
          </div>
        </div>

        {/* Title Input & Toolbar Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <div className="flex-1 min-w-[240px] max-w-md">
            <input
              id="tierlist-title-input"
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Titre de la Tier List..."
              className="w-full bg-slate-950/80 border border-slate-700 hover:border-slate-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-white font-semibold text-sm px-3 py-1.5 rounded-lg outline-none transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-add-rank"
              onClick={onAddRank}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 transition-colors shadow-sm cursor-pointer"
              title="Ajouter un nouveau rang (S+, E, F, etc.)"
            >
              <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>Ajouter un rang</span>
            </button>

            <button
              id="btn-add-custom-video"
              onClick={onAddCustomVideo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 transition-colors shadow-sm cursor-pointer"
              title="Ajouter une miniature personnalisée ou lien YouTube"
            >
              <ImagePlus className="w-3.5 h-3.5 text-sky-400" />
              <span>Ajouter miniature</span>
            </button>

            <button
              id="btn-randomize"
              onClick={onRandomize}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-slate-600 transition-colors shadow-sm cursor-pointer"
              title="Classer aléatoirement pour le fun"
            >
              <Shuffle className="w-3.5 h-3.5 text-purple-400" />
              <span>Aléatoire</span>
            </button>

            <button
              id="btn-reset-items"
              onClick={onResetItems}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:border-slate-600 transition-colors shadow-sm cursor-pointer"
              title="Remettre toutes les miniatures dans la réserve"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Vider</span>
            </button>

            <button
              id="btn-export-tierlist"
              onClick={onExport}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white shadow-md shadow-red-600/30 transition-all cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isExporting ? 'Exportation...' : 'Télécharger l\'image'}</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
