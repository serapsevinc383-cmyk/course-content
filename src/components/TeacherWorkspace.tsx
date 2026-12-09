import React, { useMemo, useState } from 'react';
import { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BookOpen,
  Check,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Heart,
  HelpCircle,
  Minus,
  Package,
  Plus,
  Send,
  Sparkles,
  Trash2,
  Users,
  Wand2,
} from 'lucide-react';
import {
  ANNUAL_PLANS,
  CATEGORY_IMAGES,
  CURATED_GAMES,
  GRADES,
  HERO_IMAGE,
  SUBJECTS,
} from '../data/curriculumLibrary';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  AbsentNoteEntry,
  AnnualPlanEntry,
  AssignmentType,
  ClassAssignment,
  ClassroomGame,
  ClassroomRoom,
  GeneratedLessonPack,
  StudentSubmission,
} from '../types/curriculum';
import { AbsentNotepad } from './AbsentNotepad';
import { GameDetailSheet } from './GameDetailSheet';
import { LessonTimerModal } from './LessonTimerModal';

interface TeacherWorkspaceProps {
  user: User | null;
  activeMobileTab: 'oyunlar' | 'sorular' | 'kodlar' | 'favoriler';
  absentNotes: AbsentNoteEntry[];
  onAddAbsentNote: (studentName: string, classLabel: string) => Promise<void>;
  onToggleAbsentResolved: (note: AbsentNoteEntry) => Promise<void>;
  onDeleteAbsentNote: (noteId: string) => Promise<void>;
  favoriteGameIds: string[];
  onToggleFavorite: (game: ClassroomGame) => Promise<void>;
  classrooms: ClassroomRoom[];
  onClassroomsChange: (rooms: ClassroomRoom[]) => void;
  assignmentsByRoom: Record<string, ClassAssignment[]>;
  onAssignmentsChange: (classCode: string, list: ClassAssignment[]) => void;
  submissionsByRoom: Record<string, StudentSubmission[]>;
  onRequireSignIn: () => void;
}

type SizePreset = 'all' | 'small' | 'medium' | 'large';

const CATEGORY_LABELS: Record<string, string> = {
  hareketli: 'Hareketli Oyun',
  takim: 'Takım Yarışı',
  bilgi: 'Bilgi & Sözcük',
  yaratici: 'Yaratıcı Atölye',
};

export const TeacherWorkspace: React.FC<TeacherWorkspaceProps> = ({
  user,
  activeMobileTab,
  absentNotes,
  onAddAbsentNote,
  onToggleAbsentResolved,
  onDeleteAbsentNote,
  favoriteGameIds,
  onToggleFavorite,
  classrooms,
  onClassroomsChange,
  assignmentsByRoom,
  onAssignmentsChange,
  submissionsByRoom,
  onRequireSignIn,
}) => {
  // Curriculum & Plan State
  const [selectedGrade, setSelectedGrade] = useState<string>('5. Sınıf');
  const [selectedSubject, setSelectedSubject] = useState<string>('Fen Bilimleri');
  const [selectedPlanId, setSelectedPlanId] = useState<string>(ANNUAL_PLANS[0].id);
  const [customTopic, setCustomTopic] = useState<string>(ANNUAL_PLANS[0].dailyTopic);
  const [customObjective, setCustomObjective] = useState<string>(ANNUAL_PLANS[0].objective);

  // Classroom Filters
  const [classSize, setClassSize] = useState<number>(24);
  const [sizePreset, setSizePreset] = useState<SizePreset>('all');
  const [maxDuration, setMaxDuration] = useState<number>(40);
  const [zeroPrepOnly, setZeroPrepOnly] = useState<boolean>(false);
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [activeClassLabel, setActiveClassLabel] = useState<string>('5-A');

  // AI Generated Additions
  const [aiGames, setAiGames] = useState<ClassroomGame[]>([]);
  const [aiQuestions, setAiQuestions] = useState<AnnualPlanEntry['questions']>([]);
  const [aiRiddles, setAiRiddles] = useState<AnnualPlanEntry['riddles']>([]);
  const [aiHomework, setAiHomework] = useState<AnnualPlanEntry['homeworkSuggestion'] | null>(null);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState<string | null>(null);

  // Interactive Question/Riddle reveal state
  const [revealedQuestions, setRevealedQuestions] = useState<Record<string, boolean>>({});
  const [revealedRiddles, setRevealedRiddles] = useState<Record<string, boolean>>({});

  // Detail & Timer modals
  const [activeGame, setActiveGame] = useState<ClassroomGame | null>(null);
  const [timerGame, setTimerGame] = useState<ClassroomGame | null>(null);

  // Classroom Code Creation & Publishing state
  const [newClassName, setNewClassName] = useState('5-A Fen Bilimleri');
  const [newClassCode, setNewClassCode] = useState('FEN5A2');
  const [selectedClassCode, setSelectedClassCode] = useState<string>('');
  const [publishingMsg, setPublishingMsg] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [savingPlanMsg, setSavingPlanMsg] = useState<string | null>(null);

  // Matching annual plans for selected grade/subject
  const matchingPlans = useMemo(() => {
    const exact = ANNUAL_PLANS.filter(
      (p) => p.grade === selectedGrade && p.subject === selectedSubject
    );
    if (exact.length > 0) return exact;
    const bySubject = ANNUAL_PLANS.filter((p) => p.subject === selectedSubject);
    return bySubject.length > 0 ? bySubject : ANNUAL_PLANS;
  }, [selectedGrade, selectedSubject]);

  const currentPlan = useMemo(() => {
    return (
      ANNUAL_PLANS.find((p) => p.id === selectedPlanId) ||
      matchingPlans[0] ||
      ANNUAL_PLANS[0]
    );
  }, [selectedPlanId, matchingPlans]);

  const handleGradeChange = (grade: string) => {
    setSelectedGrade(grade);
    const nextPlan =
      ANNUAL_PLANS.find((p) => p.grade === grade && p.subject === selectedSubject) ||
      ANNUAL_PLANS.find((p) => p.grade === grade) ||
      ANNUAL_PLANS[0];
    if (nextPlan) {
      setSelectedPlanId(nextPlan.id);
      setCustomTopic(nextPlan.dailyTopic);
      setCustomObjective(nextPlan.objective);
    }
  };

  const handleSubjectChange = (subject: string) => {
    setSelectedSubject(subject);
    const nextPlan =
      ANNUAL_PLANS.find((p) => p.grade === selectedGrade && p.subject === subject) ||
      ANNUAL_PLANS.find((p) => p.subject === subject) ||
      ANNUAL_PLANS[0];
    if (nextPlan) {
      setSelectedPlanId(nextPlan.id);
      setCustomTopic(nextPlan.dailyTopic);
      setCustomObjective(nextPlan.objective);
    }
  };

  const handlePlanSelect = (planId: string) => {
    setSelectedPlanId(planId);
    const found = ANNUAL_PLANS.find((p) => p.id === planId);
    if (found) {
      setCustomTopic(found.dailyTopic);
      setCustomObjective(found.objective);
    }
  };

  const handleSizePreset = (preset: SizePreset) => {
    setSizePreset(preset);
    if (preset === 'small') setClassSize(15);
    if (preset === 'medium') setClassSize(24);
    if (preset === 'large') setClassSize(34);
  };

  const allAvailableGames = useMemo(() => {
    return [...aiGames, ...CURATED_GAMES];
  }, [aiGames]);

  const filteredGames = useMemo(() => {
    const showFavorites = activeMobileTab === 'favoriler' || favoritesOnly;

    return allAvailableGames
      .filter((game) => {
        if (game.durationMinutes > maxDuration || game.durationMinutes > 40) return false;
        if (zeroPrepOnly && !game.zeroPrep) return false;
        if (showFavorites && !favoriteGameIds.includes(game.id)) return false;

        // Class size filter
        if (classSize < game.minStudents || classSize > game.maxStudents) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        // Prioritize games matching the selected subject/grade or AI-generated games
        const aScore =
          (a.id.startsWith('ai-') ? 4 : 0) +
          (a.subject === selectedSubject ? 2 : 0) +
          (a.grade === selectedGrade ? 1 : 0);
        const bScore =
          (b.id.startsWith('ai-') ? 4 : 0) +
          (b.subject === selectedSubject ? 2 : 0) +
          (b.grade === selectedGrade ? 1 : 0);
        return bScore - aScore;
      });
  }, [
    allAvailableGames,
    maxDuration,
    zeroPrepOnly,
    favoritesOnly,
    activeMobileTab,
    favoriteGameIds,
    classSize,
    selectedSubject,
    selectedGrade,
  ]);

  const activeQuestions = useMemo(() => {
    return aiQuestions.length > 0 ? aiQuestions : currentPlan.questions;
  }, [aiQuestions, currentPlan]);

  const activeRiddles = useMemo(() => {
    return aiRiddles.length > 0 ? aiRiddles : currentPlan.riddles;
  }, [aiRiddles, currentPlan]);

  const activeHomework = useMemo(() => {
    return aiHomework || currentPlan.homeworkSuggestion;
  }, [aiHomework, currentPlan]);

  const handleGenerateLessonPack = async () => {
    setGenerating(true);
    setGenError(null);
    try {
      const response = await fetch('/api/generate-lesson-pack', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grade: selectedGrade,
          subject: selectedSubject,
          weekLabel: currentPlan.weekLabel,
          annualUnit: currentPlan.annualUnit,
          dailyTopic: customTopic.trim() || currentPlan.dailyTopic,
          objective: customObjective.trim() || currentPlan.objective,
          classSize,
          maxDuration,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Ders paketi üretilemedi.');
      }
      const pack = data as GeneratedLessonPack;
      const stamp = Date.now();
      const mappedGames: ClassroomGame[] = (pack.games || []).map((g, i) => ({
        id: `ai-game-${stamp}-${i}`,
        title: g.title,
        category: g.category || 'takim',
        summary: g.summary,
        durationMinutes: Math.min(Math.max(Number(g.durationMinutes) || 20, 5), 40),
        minStudents: Math.max(Number(g.minStudents) || 8, 5),
        maxStudents: Math.min(Math.max(Number(g.maxStudents) || 40, classSize), 60),
        seatingFormat: g.seatingFormat,
        zeroPrep: Boolean(g.zeroPrep),
        grade: selectedGrade,
        subject: selectedSubject,
        topicTags: [customTopic || currentPlan.dailyTopic],
        steps: g.steps || [],
        materials: g.materials || [],
        teacherTip: g.teacherTip || '',
        imageUrl: CATEGORY_IMAGES[g.category] || HERO_IMAGE,
      }));
      setAiGames(mappedGames);
      setAiQuestions(
        (pack.questions || []).map((q, idx) => ({
          id: `ai-q-${stamp}-${idx}`,
          ...q,
        }))
      );
      setAiRiddles(
        (pack.riddles || []).map((r, idx) => ({
          id: `ai-r-${stamp}-${idx}`,
          ...r,
        }))
      );
      if (pack.homeworkSuggestion) {
        setAiHomework(pack.homeworkSuggestion);
      }
    } catch (err) {
      setGenError(err instanceof Error ? err.message : 'Bir hata oluştu.');
    } finally {
      setGenerating(false);
    }
  };

  const handleSavePlanToFirestore = async () => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    const planPath = `teachers/${user.uid}/lessonPlans`;
    try {
      await addDoc(collection(db, planPath), {
        teacherId: user.uid,
        grade: selectedGrade.slice(0, 32),
        subject: selectedSubject.slice(0, 64),
        weekLabel: currentPlan.weekLabel.slice(0, 64),
        annualUnit: currentPlan.annualUnit.slice(0, 120),
        dailyTopic: (customTopic || currentPlan.dailyTopic).slice(0, 160),
        objective: (customObjective || currentPlan.objective).slice(0, 300),
        classSize,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSavingPlanMsg('Günlük ve yıllık planınız hesabınıza kaydedildi.');
      window.setTimeout(() => setSavingPlanMsg(null), 4000);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, planPath);
    }
  };

  const handleCreateClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onRequireSignIn();
      return;
    }
    const cleanCode = newClassCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 4 || cleanCode.length > 12) {
      setPublishingMsg('Sınıf kodu 4-12 karakter büyük harf ve rakamdan oluşmalıdır.');
      return;
    }
    const cleanName = newClassName.trim().slice(0, 60) || `${selectedGrade} ${selectedSubject}`;
    const roomPath = `classrooms/${cleanCode}`;
    try {
      await setDoc(doc(db, 'classrooms', cleanCode), {
        classCode: cleanCode,
        ownerId: user.uid,
        teacherTitle: (user.displayName || 'Öğretmen').slice(0, 80),
        className: cleanName,
        grade: selectedGrade.slice(0, 32),
        subject: selectedSubject.slice(0, 64),
        studentCount: classSize,
        activeTopic: (customTopic || currentPlan.dailyTopic).slice(0, 160),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const newRoom: ClassroomRoom = {
        classCode: cleanCode,
        ownerId: user.uid,
        teacherTitle: user.displayName || 'Öğretmen',
        className: cleanName,
        grade: selectedGrade,
        subject: selectedSubject,
        studentCount: classSize,
        activeTopic: customTopic || currentPlan.dailyTopic,
      };
      const updated = [newRoom, ...classrooms.filter((r) => r.classCode !== cleanCode)];
      onClassroomsChange(updated);
      setSelectedClassCode(cleanCode);
      setPublishingMsg(`"${cleanCode}" sınıf kodu oluşturuldu. Öğrencilerinizle paylaşabilirsiniz.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, roomPath);
    }
  };

  const activeTargetCode = selectedClassCode || classrooms[0]?.classCode || '';

  const publishAssignment = async (
    title: string,
    assignmentType: AssignmentType,
    instructions: string,
    durationMinutes: number,
    items: ClassAssignment['items']
  ) => {
    if (!user) {
      onRequireSignIn();
      return;
    }
    if (!activeTargetCode) {
      setPublishingMsg('Önce aşağıdan bir Sınıf Kodu oluşturun, ardından ödev yayınlayın.');
      document.getElementById('sinif-kodlari')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    const assignPath = `classrooms/${activeTargetCode}/assignments`;
    try {
      const safeDuration = Math.min(Math.max(durationMinutes, 1), 40);
      const docRef = await addDoc(collection(db, assignPath), {
        classCode: activeTargetCode,
        ownerId: user.uid,
        title: title.slice(0, 140),
        assignmentType,
        topic: (customTopic || currentPlan.dailyTopic).slice(0, 160),
        instructions: instructions.slice(0, 600),
        dueLabel: 'Sonraki Ders',
        durationMinutes: safeDuration,
        items: items.slice(0, 15),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await updateDoc(doc(db, 'classrooms', activeTargetCode), {
        activeTopic: (customTopic || currentPlan.dailyTopic).slice(0, 160),
        updatedAt: serverTimestamp(),
      });

      const created: ClassAssignment = {
        id: docRef.id,
        classCode: activeTargetCode,
        ownerId: user.uid,
        title,
        assignmentType,
        topic: customTopic || currentPlan.dailyTopic,
        instructions,
        dueLabel: 'Sonraki Ders',
        durationMinutes: safeDuration,
        items,
      };
      onAssignmentsChange(activeTargetCode, [
        created,
        ...(assignmentsByRoom[activeTargetCode] || []),
      ]);
      setPublishingMsg(`"${title}" ${activeTargetCode} sınıfına gönderildi!`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, assignPath);
    }
  };

  const handleDeleteAssignment = async (classCode: string, assignmentId: string) => {
    const path = `classrooms/${classCode}/assignments/${assignmentId}`;
    try {
      await deleteDoc(doc(db, 'classrooms', classCode, 'assignments', assignmentId));
      onAssignmentsChange(
        classCode,
        (assignmentsByRoom[classCode] || []).filter((a) => a.id !== assignmentId)
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 2000);
  };

  const showGamesSection =
    activeMobileTab === 'oyunlar' || activeMobileTab === 'favoriler';
  const showQuestionsSection = activeMobileTab === 'sorular';
  const showCodesSection = activeMobileTab === 'kodlar';

  return (
    <div className="space-y-8">
      {/* Top Hero Stage: Plan Selector (8 cols) + Top-Right Absent Students Notepad (4 cols) */}
      <section
        id="plan-oyunlar"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-12">
            <div className="md:col-span-7 p-6 sm:p-7 space-y-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#0284C7]">
                  Yıllık &amp; Günlük Plan Uyumlu Sınıf Rehberi
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
                  Ders saatini aşmayan sınıf oyunları, hazır sorular ve bilmeceler.
                </h1>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="grade-select"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Sınıf Düzeyi
                  </label>
                  <select
                    id="grade-select"
                    value={selectedGrade}
                    onChange={(e) => handleGradeChange(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="subject-select"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Ders Branşı
                  </label>
                  <select
                    id="subject-select"
                    value={selectedSubject}
                    onChange={(e) => handleSubjectChange(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="annual-plan-select"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Yıllık Plan Haftası &amp; Ünitesi
                </label>
                <select
                  id="annual-plan-select"
                  value={currentPlan.id}
                  onChange={(e) => handlePlanSelect(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                >
                  {matchingPlans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.weekLabel} — {p.annualUnit}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="daily-topic-input"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Günlük Plan Konusu
                  </label>
                  <input
                    id="daily-topic-input"
                    type="text"
                    maxLength={160}
                    value={customTopic}
                    onChange={(e) => setCustomTopic(e.target.value)}
                    placeholder="Örn: Kesirlerde Toplama ve Çıkarma"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="daily-objective-input"
                    className="block text-xs font-medium text-slate-600 mb-1"
                  >
                    Kazanım Özeti
                  </label>
                  <input
                    id="daily-objective-input"
                    type="text"
                    maxLength={300}
                    value={customObjective}
                    onChange={(e) => setCustomObjective(e.target.value)}
                    placeholder="Öğrencilerin derste kazanacağı hedef..."
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={generating}
                  onClick={handleGenerateLessonPack}
                  className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Wand2 className="w-4 h-4" />
                  {generating ? 'Paket Hazırlanıyor...' : 'Konuya Özel Oyun & Soru Öner'}
                </button>
                <button
                  type="button"
                  onClick={handleSavePlanToFirestore}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-medium transition-colors cursor-pointer"
                >
                  Planı Kaydet
                </button>
              </div>

              {genError && (
                <p role="alert" className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                  {genError}
                </p>
              )}
              {savingPlanMsg && (
                <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                  {savingPlanMsg}
                </p>
              )}
            </div>

            <div className="md:col-span-5 relative min-h-[220px] bg-slate-100">
              <img
                src={HERO_IMAGE}
                alt="Sınıf masası üzerinde ahşap tangram, kum saati ve renkli ders kartları"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/75 via-slate-900/20 to-transparent flex flex-col justify-end p-5 text-white">
                <p className="text-xs font-mono tabular-nums text-sky-200">
                  {selectedGrade} · {selectedSubject}
                </p>
                <p className="font-display text-base font-semibold leading-snug mt-0.5">
                  {customTopic || currentPlan.dailyTopic}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Top-Right Corner Absent Student Sticky Notepad */}
        <div className="lg:col-span-4 lg:sticky lg:top-6">
          <AbsentNotepad
            notes={absentNotes}
            activeClassLabel={activeClassLabel}
            onClassLabelChange={setActiveClassLabel}
            onAddNote={onAddAbsentNote}
            onToggleResolved={onToggleAbsentResolved}
            onDeleteNote={onDeleteAbsentNote}
            isSignedIn={Boolean(user)}
          />
        </div>
      </section>

      {/* Full-Width Filter Strip: Class Size (Mevcut), <=40 min Duration, Zero-Prep, Favorites */}
      <section
        aria-label="Sınıf ve süre filtreleri"
        className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-center"
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#0284C7]" />
              Sınıf Mevcudu
            </span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {classSize} öğrenci
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSizePreset('all');
                setClassSize((c) => Math.max(8, c - 1));
              }}
              aria-label="Mevcudu azalt"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <input
              type="range"
              min={8}
              max={42}
              value={classSize}
              aria-label="Sınıf mevcudu kaydırıcısı"
              onChange={(e) => {
                setSizePreset('all');
                setClassSize(Number(e.target.value));
              }}
              className="flex-1 accent-[#0284C7] cursor-pointer"
            />
            <button
              type="button"
              onClick={() => {
                setSizePreset('all');
                setClassSize((c) => Math.min(42, c + 1));
              }}
              aria-label="Mevcudu artır"
              className="min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 flex items-center justify-center hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700">Mevcut Grubu Seç</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            {(
              [
                { id: 'small', label: 'Küçük ≤18' },
                { id: 'medium', label: 'Orta 19-28' },
                { id: 'large', label: 'Kalabalık 29+' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => handleSizePreset(btn.id)}
                className={`min-h-[36px] px-2 py-1 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  sizePreset === btn.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-700 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#0284C7]" />
            Maks. Oyun Süresi (≤ 1 Ders Saati)
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            {[15, 25, 40].map((limitMin) => (
              <button
                key={limitMin}
                type="button"
                onClick={() => setMaxDuration(limitMin)}
                className={`min-h-[36px] px-2 py-1 text-xs font-mono font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  maxDuration === limitMin
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                ≤ {limitMin} dk
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap lg:flex-col gap-2">
          <button
            type="button"
            onClick={() => setZeroPrepOnly((v) => !v)}
            className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              zeroPrepOnly
                ? 'border-[#0284C7] bg-sky-50 text-[#0369A1]'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            Sadece Malzemesiz Oyunlar
          </button>
          <button
            type="button"
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              favoritesOnly
                ? 'border-rose-300 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
            Favori Oyunlar ({favoriteGameIds.length})
          </button>
        </div>
      </section>

      {/* Games & Activities Grid */}
      <section
        className={`space-y-4 ${showGamesSection ? 'block' : 'hidden lg:block'}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {activeMobileTab === 'favoriler' || favoritesOnly
                ? 'Favori Sınıf Oyunlarınız'
                : 'Önerilen Sınıf İçi Oyunlar ve Etkinlikler'}
            </h2>
            <p className="text-sm text-slate-600">
              Tüm oyunlar 40 dakikalık ders süresini aşmayacak şekilde planlandı ve{' '}
              <span className="font-mono tabular-nums font-medium text-slate-900">
                {classSize}
              </span>{' '}
              kişilik mevcuda göre malzeme hesabıyla sunuluyor.
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {filteredGames.length} oyun listeleniyor
          </span>
        </div>

        {filteredGames.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
            <p className="text-base font-medium text-slate-900">
              Seçilen filtrelere uygun oyun bulunamadı.
            </p>
            <p className="text-sm text-slate-600">
              Süre sınırını 40 dakikaya genişletebilir veya yukarıdan konuya özel yeni oyun üretebilirsiniz.
            </p>
            <button
              type="button"
              onClick={() => {
                setZeroPrepOnly(false);
                setFavoritesOnly(false);
                setMaxDuration(40);
                setClassSize(24);
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-medium cursor-pointer"
            >
              Filtreleri Sıfırla
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGames.map((game) => {
              const isFav = favoriteGameIds.includes(game.id);
              const imgSrc =
                game.imageUrl || CATEGORY_IMAGES[game.category] || HERO_IMAGE;

              return (
                <article
                  key={game.id}
                  className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                      <img
                        src={imgSrc}
                        alt={game.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(game)}
                        aria-label={
                          isFav
                            ? `${game.title} oyununu favorilerden çıkar`
                            : `${game.title} oyununu favorilere ekle`
                        }
                        className={`absolute top-3 right-3 min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer ${
                          isFav
                            ? 'bg-rose-600 text-white'
                            : 'bg-white/90 text-slate-700 hover:bg-white'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="p-5 space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <span className="font-medium text-[#0284C7]">
                          {CATEGORY_LABELS[game.category] || 'Etkinlik'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {game.durationMinutes} dk
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {game.minStudents}–{game.maxStudents} kişi
                        </span>
                        {game.zeroPrep && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-emerald-700 font-medium">Malzemesiz</span>
                          </>
                        )}
                      </div>

                      <h3 className="font-display text-lg font-semibold text-slate-900">
                        {game.title}
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                        {game.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3 border-t border-slate-100">
                    <span className="text-xs text-slate-500 truncate">
                      {game.materials.length} kalem malzeme · {game.grade}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveGame(game)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                    >
                      Detay &amp; Malzemeler
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Ready Questions & Riddles Split */}
      <section
        id="sorular-bilmeceler"
        className={`grid grid-cols-1 lg:grid-cols-12 gap-6 ${
          showQuestionsSection ? 'grid' : 'hidden lg:grid'
        }`}
      >
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#0284C7]">
                Konu: {customTopic || currentPlan.dailyTopic}
              </p>
              <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                Hazır Sınıf Soruları
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                publishAssignment(
                  `${customTopic || currentPlan.dailyTopic} — Tekrar Testi`,
                  'tekrar',
                  'Derste işlediğimiz konuyu pekiştirmek için aşağıdaki soruları çözün.',
                  15,
                  activeQuestions.map((q) => ({
                    prompt: q.question,
                    options: q.options,
                    answer: q.correctAnswer,
                    hintOrExplanation: q.explanation,
                  }))
                )
              }
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5" />
              Öğrencilere Tekrar Gönder
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {activeQuestions.map((q, idx) => {
              const isOpen = !!revealedQuestions[q.id];
              return (
                <div key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-medium text-slate-900 leading-relaxed">
                      <span className="font-mono text-slate-400 mr-1.5">{idx + 1}.</span>
                      {q.question}
                    </p>
                    <span className="text-xs text-slate-500 shrink-0">{q.difficulty}</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
                    {q.options.map((opt, optIdx) => {
                      const isCorrect = opt === q.correctAnswer;
                      return (
                        <div
                          key={optIdx}
                          className={`px-3 py-2 rounded-lg border ${
                            isOpen && isCorrect
                              ? 'border-emerald-400 bg-emerald-50 text-emerald-900 font-medium'
                              : 'border-slate-200 bg-slate-50/60'
                          }`}
                        >
                          {opt}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setRevealedQuestions((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                    }
                    className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-[#0284C7] hover:bg-sky-50 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {isOpen ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        Cevabı Gizle
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        Doğru Cevabı ve Açıklamayı Gör
                      </>
                    )}
                  </button>

                  {isOpen && (
                    <p className="text-xs text-emerald-800 bg-emerald-50/70 rounded-xl px-3.5 py-2.5">
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#0284C7]">Isınma &amp; Ödül Köşesi</p>
              <h2 className="font-display text-xl font-bold text-slate-900 mt-0.5">
                Konuya Uygun Bilmeceler
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                publishAssignment(
                  `${customTopic || currentPlan.dailyTopic} — Bilmeceler`,
                  'bilmece',
                  'İpuçlarını inceleyip bilmeceleri tahmin etmeye çalışın!',
                  10,
                  activeRiddles.map((r) => ({
                    prompt: r.riddle,
                    answer: r.answer,
                    hintOrExplanation: r.hint,
                  }))
                )
              }
              className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 text-[#0284C7]" />
              Sınıfa Paylaş
            </button>
          </div>

          <div className="space-y-4">
            {activeRiddles.map((r) => {
              const isRevealed = !!revealedRiddles[r.id];
              return (
                <div
                  key={r.id}
                  className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5"
                >
                  <p className="text-sm font-medium text-slate-900 leading-relaxed">
                    “{r.riddle}”
                  </p>
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                    İpucu: {r.hint}
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedRiddles((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                      }
                      className="min-h-[40px] px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-800 hover:bg-slate-100 cursor-pointer"
                    >
                      {isRevealed ? 'Cevabı Gizle' : 'Cevabı Aç'}
                    </button>
                    {isRevealed && (
                      <span className="text-sm font-semibold text-emerald-700">
                        {r.answer}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-sky-50/70 border border-sky-200/80 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#0369A1]">
                Önerilen Ev Tekrarı / Ödev
              </p>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {activeHomework.durationMinutes} dk
              </span>
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              {activeHomework.title}
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              {activeHomework.instructions}
            </p>
            <button
              type="button"
              onClick={() =>
                publishAssignment(
                  activeHomework.title,
                  'odev',
                  activeHomework.instructions,
                  activeHomework.durationMinutes,
                  [
                    {
                      prompt: activeHomework.instructions,
                      answer: 'Çalışmanı defterine not al veya öğrenci ekranından tamamla.',
                      hintOrExplanation: customObjective || currentPlan.objective,
                    },
                  ]
                )
              }
              className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Bu Ödevi Ders Koduyla Yayınla
            </button>
          </div>
        </div>
      </section>

      {/* Class Codes & Student Review Assignments Management */}
      <section
        id="sinif-kodlari"
        className={`bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 ${
          showCodesSection ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#0284C7]">
              Öğrenci Katılımı &amp; Ödev Yayını
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Sınıf Kodları ve Öğrenci Tekrar Etkinlikleri
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Sınıflarınız için kısa ders kodları oluşturun; öğrencileriniz bu kodlarla giriş yapıp tekrar testlerini, bilmeceleri ve ödevleri görebilsin.
            </p>
          </div>
        </div>

        {publishingMsg && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{publishingMsg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateClassroom}
            className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4"
          >
            <h3 className="font-display text-base font-semibold text-slate-900">
              Yeni Sınıf Kodu Oluştur
            </h3>
            <div className="space-y-3">
              <div>
                <label
                  htmlFor="new-class-name"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Sınıf / Şube Adı
                </label>
                <input
                  id="new-class-name"
                  type="text"
                  maxLength={60}
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Örn: 5-A Fen Bilimleri"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="new-class-code"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Ders Kodu (4–12 Karakter)
                </label>
                <input
                  id="new-class-code"
                  type="text"
                  maxLength={12}
                  value={newClassCode}
                  onChange={(e) =>
                    setNewClassCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                  }
                  placeholder="Örn: FEN5A2"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white font-mono text-sm uppercase tracking-wider text-slate-900"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium transition-colors cursor-pointer"
            >
              {user ? 'Sınıf Kodunu Kaydet' : 'Kaydetmek İçin Google ile Giriş Yap'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            {classrooms.length === 0 ? (
              <div className="border border-slate-200 rounded-2xl p-6 text-center space-y-2">
                <BookOpen className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-sm font-medium text-slate-900">
                  Henüz oluşturulmuş sınıf kodunuz yok
                </p>
                <p className="text-xs text-slate-600">
                  Sol taraftan ilk sınıf kodunuzu oluşturduğunuzda burada görünecek. Öğrenciler ayrıca “Öğrenci Görünümü” sekmesinde <span className="font-mono font-semibold">ORNEK5</span> kodunu hemen deneyebilir.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {classrooms.map((room) => {
                  const isSelected = activeTargetCode === room.classCode;
                  const roomAssignments = assignmentsByRoom[room.classCode] || [];
                  const roomSubmissions = submissionsByRoom[room.classCode] || [];

                  return (
                    <div
                      key={room.classCode}
                      className={`border rounded-2xl p-5 space-y-4 transition-colors ${
                        isSelected
                          ? 'border-[#0284C7] bg-sky-50/30'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span>{room.grade}</span>
                            <span aria-hidden="true">·</span>
                            <span>{room.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {room.studentCount} öğrenci
                            </span>
                          </div>
                          <h4 className="font-display text-lg font-semibold text-slate-900">
                            {room.className}
                          </h4>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopyCode(room.classCode)}
                            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-mono text-sm font-semibold text-slate-900 inline-flex items-center gap-2 cursor-pointer"
                          >
                            {room.classCode}
                            {copiedCode === room.classCode ? (
                              <Check className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Copy className="w-4 h-4 text-slate-400" />
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => setSelectedClassCode(room.classCode)}
                            className={`min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                              isSelected
                                ? 'bg-[#0284C7] text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isSelected ? 'Aktif Hedef Sınıf' : 'Seç'}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-2 border-t border-slate-100">
                        <span className="font-mono tabular-nums">
                          {roomAssignments.length} yayınlanmış ödev/etkinlik
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {roomSubmissions.length} öğrenci teslimi
                        </span>
                      </div>

                      {roomAssignments.length > 0 && (
                        <ul className="divide-y divide-slate-100">
                          {roomAssignments.map((assign) => (
                            <li
                              key={assign.id}
                              className="py-2 flex items-center justify-between gap-3 text-sm"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-slate-800 truncate">
                                  {assign.title}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {assign.topic} · {assign.durationMinutes} dk
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteAssignment(room.classCode, assign.id)
                                }
                                aria-label={`${assign.title} ödevini sil`}
                                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <GameDetailSheet
        game={activeGame}
        classSize={classSize}
        isFavorite={activeGame ? favoriteGameIds.includes(activeGame.id) : false}
        onToggleFavorite={onToggleFavorite}
        onStartTimer={(g) => {
          setActiveGame(null);
          setTimerGame(g);
        }}
        onPublishToStudents={(g) => {
          setActiveGame(null);
          publishAssignment(
            `${g.title} — Ev Tekrarı`,
            'tekrar',
            `${g.summary} Konuyla ilgili soruları tekrar ederek bir sonraki derse hazırlan.`,
            Math.min(g.durationMinutes, 20),
            activeQuestions.slice(0, 3).map((q) => ({
              prompt: q.question,
              options: q.options,
              answer: q.correctAnswer,
              hintOrExplanation: q.explanation,
            }))
          );
        }}
        onClose={() => setActiveGame(null)}
      />

      <LessonTimerModal
        isOpen={Boolean(timerGame)}
        gameTitle={timerGame?.title || ''}
        initialMinutes={timerGame?.durationMinutes || 20}
        onClose={() => setTimerGame(null)}
      />
    </div>
  );
};
