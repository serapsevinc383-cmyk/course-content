import React, { useState } from 'react';
import { Check, Plus, Trash2, StickyNote, ChevronUp, ChevronDown } from 'lucide-react';
import { AbsentNoteEntry } from '../types/curriculum';

interface AbsentNotepadProps {
  notes: AbsentNoteEntry[];
  activeClassLabel: string;
  onClassLabelChange: (label: string) => void;
  onAddNote: (studentName: string, classLabel: string) => Promise<void> | void;
  onToggleResolved: (note: AbsentNoteEntry) => Promise<void> | void;
  onDeleteNote: (noteId: string) => Promise<void> | void;
  isSignedIn: boolean;
}

export const AbsentNotepad: React.FC<AbsentNotepadProps> = ({
  notes,
  activeClassLabel,
  onClassLabelChange,
  onAddNote,
  onToggleResolved,
  onDeleteNote,
  isSignedIn,
}) => {
  const [studentName, setStudentName] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);

  const todayFormatted = new Date().toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = studentName.trim();
    if (!trimmed) return;
    await onAddNote(trimmed.slice(0, 80), activeClassLabel);
    setStudentName('');
  };

  const pendingCount = notes.filter((n) => !n.resolved).length;

  return (
    <aside
      aria-label="Gelmeyen Öğrenciler Not Defteri"
      className="relative w-full rounded-2xl border border-amber-300/80 shadow-sm overflow-hidden ruled-paper text-slate-900"
    >
      {/* Subtle tape accent at the top center */}
      <div
        aria-hidden="true"
        className="mx-auto w-14 h-2 bg-amber-200/80 border-x border-b border-amber-300/60 rounded-b-sm"
      />

      <div className="px-4 pt-2 pb-3 pl-11">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-amber-300/60">
          <div className="flex items-center gap-2 min-w-0">
            <StickyNote className="w-4 h-4 text-amber-700 shrink-0" />
            <h2 className="font-display text-sm font-semibold text-slate-900 truncate">
              Gelmeyenler Notu
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-mono text-xs tabular-nums text-slate-600">
              {todayFormatted} · {pendingCount} kişi
            </span>
            <button
              type="button"
              onClick={() => setIsCollapsed((prev) => !prev)}
              aria-label={isCollapsed ? 'Not defterini aç' : 'Not defterini küçült'}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-700 hover:bg-amber-200/60 transition-colors cursor-pointer lg:hidden"
            >
              {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {!isCollapsed && (
          <div className="pt-2.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
              <label htmlFor="notepad-class-select" className="font-medium shrink-0">
                Şube:
              </label>
              <select
                id="notepad-class-select"
                value={activeClassLabel}
                onChange={(e) => onClassLabelChange(e.target.value)}
                className="bg-amber-50/90 border border-amber-300/80 rounded-lg px-2 py-1 text-xs font-medium text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
              >
                <option value="5-A">5-A</option>
                <option value="5-B">5-B</option>
                <option value="6-A">6-A</option>
                <option value="7-A">7-A</option>
                <option value="3-A">3-A</option>
                <option value="4-B">4-B</option>
                <option value="8-A">8-A</option>
              </select>
              <span className="text-[11px] text-slate-500 ml-auto truncate">
                {isSignedIn ? 'Buluta kayıtlı' : 'Cihaza kayıtlı'}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                value={studentName}
                maxLength={80}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Gelmeyen öğrenci adı..."
                className="flex-1 min-w-0 h-11 px-3 rounded-xl bg-white/85 border border-amber-300/90 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
              />
              <button
                type="submit"
                aria-label="Gelmeyen öğrenci ekle"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>

            {notes.length === 0 ? (
              <p className="text-xs text-slate-600 py-2 leading-relaxed">
                Bugün için yoklama notu eklenmedi. Ders sırasında gelmeyen öğrencileri hızlıca buraya not alabilirsiniz.
              </p>
            ) : (
              <ul className="max-h-48 overflow-y-auto divide-y divide-amber-300/50 pr-1">
                {notes.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 py-1.5 text-sm"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleResolved(item)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left min-h-[40px] cursor-pointer"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          item.resolved
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-white/80 border-amber-400 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                      <span
                        className={`truncate ${
                          item.resolved ? 'line-through text-slate-500' : 'text-slate-900 font-medium'
                        }`}
                      >
                        {item.studentName}
                      </span>
                      <span className="text-xs font-mono text-slate-500 shrink-0">
                        {item.classLabel}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(item.id)}
                      aria-label={`${item.studentName} notunu sil`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50/70 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
