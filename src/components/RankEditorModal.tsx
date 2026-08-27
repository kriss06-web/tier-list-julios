import React, { useState } from 'react';
import { TierRank } from '../types';
import { COLOR_PALETTE } from '../data/defaultData';
import { X, Check, Trash2, Palette } from 'lucide-react';

interface RankEditorModalProps {
  rank: TierRank | null; // null if creating a new rank
  isOpen: boolean;
  onClose: () => void;
  onSave: (rankData: { label: string; color: string; textColor: string }) => void;
  onDelete?: (rankId: string) => void;
}

export const RankEditorModal: React.FC<RankEditorModalProps> = ({
  rank,
  isOpen,
  onClose,
  onSave,
  onDelete,
}) => {
  if (!isOpen) return null;

  const [label, setLabel] = useState(rank ? rank.label : 'S+');
  const [color, setColor] = useState(rank ? rank.color : '#B10DC9');
  const [textColor, setTextColor] = useState(rank ? rank.textColor || '#FFFFFF' : '#FFFFFF');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    onSave({
      label: label.trim(),
      color,
      textColor,
    });
    onClose();
  };

  return (
    <div
      id="rank-editor-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Palette className="w-5 h-5 text-amber-400" />
            <span>{rank ? `Modifier le rang "${rank.label}"` : 'Ajouter un nouveau rang'}</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Preview */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300">Aperçu en direct</label>
          <div className="flex items-center justify-center p-4 bg-slate-950/80 rounded-xl border border-slate-800">
            <div
              className="px-6 py-3 rounded-lg font-black text-2xl tracking-wider shadow-lg flex items-center justify-center min-w-[100px] transition-all"
              style={{ backgroundColor: color, color: textColor }}
            >
              {label || '???'}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Label Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Nom / Lettre du rang
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="ex: S+, GOD, S, A, B, C, D, POUBELLE..."
              maxLength={12}
              required
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-white font-bold px-3 py-2 rounded-lg outline-none text-sm"
            />
          </div>

          {/* Color Palette Presets */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-300">
              Couleur prédéfinie
            </label>
            <div className="grid grid-cols-6 gap-2">
              {COLOR_PALETTE.map((preset) => (
                <button
                  key={preset.bg}
                  type="button"
                  onClick={() => {
                    setColor(preset.bg);
                    setTextColor(preset.text);
                  }}
                  className={`h-8 rounded-lg font-bold text-xs flex items-center justify-center transition-all cursor-pointer ${
                    color.toLowerCase() === preset.bg.toLowerCase()
                      ? 'ring-2 ring-white scale-105 shadow-md'
                      : 'hover:scale-105 opacity-90 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: preset.bg, color: preset.text }}
                  title={preset.name}
                >
                  {color.toLowerCase() === preset.bg.toLowerCase() && (
                    <Check className="w-4 h-4" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Color Picker & Text Color */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Couleur de fond personnalisée</label>
              <div className="flex items-center gap-2 bg-slate-950 border border-slate-700 p-1.5 rounded-lg">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-7 h-7 rounded border-0 cursor-pointer bg-transparent"
                />
                <span className="text-xs font-mono text-slate-300 uppercase">{color}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Couleur du texte</label>
              <div className="flex bg-slate-950 border border-slate-700 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setTextColor('#FFFFFF')}
                  className={`flex-1 py-1 text-xs font-bold rounded cursor-pointer transition-colors ${
                    textColor === '#FFFFFF' ? 'bg-slate-700 text-white shadow-xs' : 'text-slate-400'
                  }`}
                >
                  Blanc
                </button>
                <button
                  type="button"
                  onClick={() => setTextColor('#000000')}
                  className={`flex-1 py-1 text-xs font-bold rounded cursor-pointer transition-colors ${
                    textColor === '#000000' ? 'bg-slate-200 text-slate-950 shadow-xs' : 'text-slate-400'
                  }`}
                >
                  Noir
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
            {rank && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  onDelete(rank.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:text-white hover:bg-rose-950/80 border border-rose-900/60 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Supprimer</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20 transition-colors cursor-pointer"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
