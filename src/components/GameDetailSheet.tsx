import React, { useState } from 'react';
import { X, Clock, Users, Heart, Check, Play, Send, Package } from 'lucide-react';
import { ClassroomGame } from '../types/curriculum';

interface GameDetailSheetProps {
  game: ClassroomGame | null;
  classSize: number;
  isFavorite: boolean;
  onToggleFavorite: (game: ClassroomGame) => void;
  onStartTimer: (game: ClassroomGame) => void;
  onPublishToStudents: (game: ClassroomGame) => void;
  onClose: () => void;
}

export const GameDetailSheet: React.FC<GameDetailSheetProps> = ({
  game,
  classSize,
  isFavorite,
  onToggleFavorite,
  onStartTimer,
  onPublishToStudents,
  onClose,
}) => {
  const [checkedMaterials, setCheckedMaterials] = useState<Record<number, boolean>>({});

  if (!game) return null;

  const estimatedGroups = Math.max(2, Math.ceil(classSize / 4));

  const toggleMaterial = (idx: number) => {
    setCheckedMaterials((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end lg:items-center justify-center p-0 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
    >
      <div className="w-full lg:max-w-2xl max-h-[90vh] bg-white rounded-t-3xl lg:rounded-3xl border border-slate-200 flex flex-col overflow-hidden">
        <div className="lg:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 bg-slate-300 rounded-full" />
        </div>

        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{game.grade}</span>
              <span aria-hidden="true">·</span>
              <span>{game.subject}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{game.durationMinutes} dk</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {game.minStudents}–{game.maxStudents} kişi
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 mt-1">
              {game.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Detay penceresini kapat"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{game.summary}</p>

          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-700 py-3 border-y border-slate-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#0284C7]" />
              <span className="font-mono tabular-nums font-medium">{game.durationMinutes} dakika</span>
              <span className="text-slate-500">(1 ders saati içinde)</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0284C7]" />
              <span>{game.seatingFormat}</span>
            </div>
          </div>

          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-[#0284C7]" />
                Gerekli Malzeme Listesi
              </h4>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {classSize} kişilik mevcut (~{estimatedGroups} grup)
              </span>
            </div>

            <ul className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/50">
              {game.materials.map((mat, idx) => {
                const isChecked = !!checkedMaterials[idx];
                const computedNote = mat.perGroup
                  ? `${mat.quantityNote} (Tahmini: ${estimatedGroups * mat.perGroup} adet)`
                  : mat.quantityNote;
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleMaterial(idx)}
                      className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            isChecked
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'bg-white border-slate-300 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span
                          className={`text-sm ${
                            isChecked ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                          }`}
                        >
                          {mat.item}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 shrink-0 text-right">
                        {computedNote}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="space-y-3">
            <h4 className="font-display text-base font-semibold text-slate-900">
              Uygulama Adımları
            </h4>
            <ol className="space-y-2.5">
              {game.steps.map((step, index) => (
                <li key={index} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="rounded-2xl bg-sky-50/70 border border-sky-200/80 p-4 space-y-1">
            <p className="text-xs font-semibold text-[#0369A1]">Öğretmen İpucu</p>
            <p className="text-sm text-slate-700 leading-relaxed">{game.teacherTip}</p>
          </section>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 bg-white flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onStartTimer(game)}
            className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            Süreyi Başlat ({game.durationMinutes} dk)
          </button>

          <button
            type="button"
            onClick={() => onPublishToStudents(game)}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Send className="w-4 h-4 text-[#0284C7]" />
            Öğrencilere Gönder
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(game)}
            aria-label={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
            className={`min-h-[48px] min-w-[48px] px-3 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isFavorite
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};
