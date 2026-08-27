import React, { useState } from 'react';
import { VideoItem } from '../types';
import { X, Youtube, Image, Upload, Plus } from 'lucide-react';

interface AddCustomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddVideo: (video: VideoItem) => void;
}

export const AddCustomModal: React.FC<AddCustomModalProps> = ({
  isOpen,
  onClose,
  onAddVideo,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'youtube' | 'upload' | 'url'>('youtube');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  // Extract YouTube ID from link
  const extractYoutubeId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrorMessage('Veuillez sélectionner un fichier image valide.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      const base64 = loadEvent.target?.result as string;
      setUploadedPreview(base64);
      setErrorMessage('');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (activeTab === 'youtube') {
      const vidId = extractYoutubeId(youtubeInput.trim());
      if (!vidId) {
        setErrorMessage('Lien YouTube invalide (ex: https://www.youtube.com/watch?v=XXXXX)');
        return;
      }
      const newItem: VideoItem = {
        id: vidId,
        title: customTitle.trim() || `Vidéo YouTube (${vidId})`,
        author: 'Julios / Invité',
        thumbnailUrl: `https://i.ytimg.com/vi/${vidId}/hqdefault.jpg`,
        maxResThumbnailUrl: `https://i.ytimg.com/vi/${vidId}/maxresdefault.jpg`,
        youtubeUrl: `https://www.youtube.com/watch?v=${vidId}`,
        isCustom: true,
      };
      onAddVideo(newItem);
      onClose();
    } else if (activeTab === 'upload') {
      if (!uploadedPreview) {
        setErrorMessage('Veuillez uploader une image.');
        return;
      }
      const customId = `custom-upload-${Date.now()}`;
      const newItem: VideoItem = {
        id: customId,
        title: customTitle.trim() || 'Miniature importée',
        author: 'Personnalisé',
        thumbnailUrl: uploadedPreview,
        maxResThumbnailUrl: uploadedPreview,
        youtubeUrl: '',
        isCustom: true,
      };
      onAddVideo(newItem);
      onClose();
    } else if (activeTab === 'url') {
      if (!imageUrlInput.trim()) {
        setErrorMessage('Veuillez entrer une URL d\'image.');
        return;
      }
      const customId = `custom-url-${Date.now()}`;
      const newItem: VideoItem = {
        id: customId,
        title: customTitle.trim() || 'Miniature web',
        author: 'Personnalisé',
        thumbnailUrl: imageUrlInput.trim(),
        maxResThumbnailUrl: imageUrlInput.trim(),
        youtubeUrl: '',
        isCustom: true,
      };
      onAddVideo(newItem);
      onClose();
    }
  };

  return (
    <div
      id="add-custom-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl p-5 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-sky-400" />
            <span>Ajouter une miniature</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('youtube')}
            className={`py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'youtube'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Youtube className="w-4 h-4" />
            <span>Lien YouTube</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upload')}
            className={`py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'upload'
                ? 'bg-sky-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Fichier Image</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('url')}
            className={`py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'url'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Image className="w-4 h-4" />
            <span>URL Image</span>
          </button>
        </div>

        {errorMessage && (
          <div className="p-2.5 rounded-lg bg-rose-950/60 border border-rose-800 text-rose-300 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3">
          {activeTab === 'youtube' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Lien ou ID de la vidéo YouTube
              </label>
              <input
                type="text"
                value={youtubeInput}
                onChange={(e) => setYoutubeInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                required
                className="w-full bg-slate-950 border border-slate-700 focus:border-red-500 focus:ring-1 focus:ring-red-500 text-white text-xs px-3 py-2 rounded-lg outline-none"
              />
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Importer une image depuis votre appareil
              </label>
              <div className="border-2 border-dashed border-slate-700 hover:border-sky-500 rounded-xl p-4 text-center cursor-pointer transition-colors bg-slate-950/50">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="custom-file-input"
                />
                <label htmlFor="custom-file-input" className="cursor-pointer block">
                  {uploadedPreview ? (
                    <div className="aspect-video max-h-32 mx-auto rounded-lg overflow-hidden border border-slate-700">
                      <img src={uploadedPreview} alt="Aperçu" className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-7 h-7 mx-auto text-sky-400" />
                      <p className="text-xs font-medium text-slate-300">Cliquez pour choisir une image</p>
                      <p className="text-[10px] text-slate-500">PNG, JPG, WEBP jusqu'à 5MB</p>
                    </div>
                  )}
                </label>
              </div>
            </div>
          )}

          {activeTab === 'url' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">
                Lien direct de l'image (URL)
              </label>
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://exemple.com/image.jpg"
                required
                className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white text-xs px-3 py-2 rounded-lg outline-none"
              />
            </div>
          )}

          {/* Title input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Titre de la vidéo / miniature (optionnel)
            </label>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="ex: Julien vs Boss final..."
              className="w-full bg-slate-950 border border-slate-700 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-white text-xs px-3 py-2 rounded-lg outline-none"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-sky-500 hover:bg-sky-400 text-slate-950 shadow-md shadow-sky-500/20 transition-colors cursor-pointer"
            >
              Ajouter à la réserve
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
