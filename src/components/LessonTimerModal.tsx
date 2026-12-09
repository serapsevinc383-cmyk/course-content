import React, { useEffect, useState } from 'react';
import { Play, Pause, RotateCcw, X, Volume2 } from 'lucide-react';

interface LessonTimerModalProps {
  isOpen: boolean;
  gameTitle: string;
  initialMinutes: number;
  onClose: () => void;
}

function playBellChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.75);
  } catch {
    // Audio playback optional if blocked by browser
  }
}

export const LessonTimerModal: React.FC<LessonTimerModalProps> = ({
  isOpen,
  gameTitle,
  initialMinutes,
  onClose,
}) => {
  const clampedMinutes = Math.min(Math.max(initialMinutes, 1), 40);
  const [secondsLeft, setSecondsLeft] = useState(clampedMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    setSecondsLeft(clampedMinutes * 60);
    setIsRunning(false);
  }, [clampedMinutes, gameTitle, isOpen]);

  useEffect(() => {
    if (!isRunning || !isOpen) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playBellChime();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, isOpen]);

  if (!isOpen) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const totalSecs = clampedMinutes * 60;
  const progress = totalSecs > 0 ? ((totalSecs - secondsLeft) / totalSecs) * 100 : 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sınıf içi ders zamanlayıcı"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 p-6 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#0284C7]">
              1 Ders Saati Sınırı: Maks. 40 dk
            </p>
            <h3 className="font-display text-xl font-semibold text-slate-900 mt-1">
              {gameTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zamanlayıcıyı kapat"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 text-center space-y-3">
          <div className="font-mono text-6xl font-semibold tabular-nums tracking-tight text-slate-900">
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0284C7] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {secondsLeft === 0 && (
            <p className="text-sm font-medium text-emerald-700">
              Süre tamamlandı — değerlendirme ve kapanışa geçebilirsiniz.
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="flex-1 min-h-[48px] px-5 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                Duraklat
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                {secondsLeft === totalSecs ? 'Oyunu Başlat' : 'Devam Et'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setSecondsLeft(totalSecs);
            }}
            aria-label="Süreyi sıfırla"
            className="min-h-[48px] min-w-[48px] px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={playBellChime}
            aria-label="Zil sesini test et"
            className="min-h-[48px] min-w-[48px] px-4 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center cursor-pointer"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
