import React, { useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  HelpCircle,
  LogIn,
  Sparkles,
} from 'lucide-react';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../lib/firebase';
import {
  SAMPLE_STUDENT_ASSIGNMENTS,
  SAMPLE_STUDENT_CLASSROOM,
} from '../data/curriculumLibrary';
import {
  ClassAssignment,
  ClassroomRoom,
} from '../types/curriculum';

interface StudentPortalProps {
  user: User | null;
}

const TYPE_LABELS: Record<string, string> = {
  tekrar: 'Tekrar Etkinliği',
  odev: 'Ev Ödevi',
  bilmece: 'Konu Bilmeceleri',
  soru: 'Hazır Sorular',
};

export const StudentPortal: React.FC<StudentPortalProps> = ({ user }) => {
  const [codeInput, setCodeInput] = useState('');
  const [studentNameInput, setStudentNameInput] = useState(user?.displayName || '');
  const [classroom, setClassroom] = useState<ClassroomRoom | null>(null);
  const [assignments, setAssignments] = useState<ClassAssignment[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Interactive quiz / riddle / homework states
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [revealedRiddles, setRevealedRiddles] = useState<Record<string, boolean>>({});
  const [completedAssignments, setCompletedAssignments] = useState<Record<string, boolean>>({});
  const [savingId, setSavingId] = useState<string | null>(null);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const joinWithCode = async (rawCode: string) => {
    const cleanCode = rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleanCode.length < 4 || cleanCode.length > 12) {
      setErrorMsg('Ders kodu 4 ile 12 karakter arasında harf ve rakamlardan oluşmalıdır.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSaveFeedback(null);

    try {
      if (cleanCode === SAMPLE_STUDENT_CLASSROOM.classCode) {
        setClassroom(SAMPLE_STUDENT_CLASSROOM);
        setAssignments(SAMPLE_STUDENT_ASSIGNMENTS);
        setLoading(false);
        return;
      }

      const roomRef = doc(db, 'classrooms', cleanCode);
      const roomSnap = await getDoc(roomRef).catch((err) =>
        handleFirestoreError(err, OperationType.GET, `classrooms/${cleanCode}`)
      );

      if (!roomSnap.exists()) {
        setErrorMsg(
          `"${cleanCode}" koduna sahip bir sınıf bulunamadı. Öğretmeninizden güncel ders kodunu isteyin veya ORNEK5 demo kodunu deneyin.`
        );
        setClassroom(null);
        setAssignments([]);
        setLoading(false);
        return;
      }

      const data = roomSnap.data();
      setClassroom({
        classCode: data.classCode,
        ownerId: data.ownerId,
        teacherTitle: data.teacherTitle,
        className: data.className,
        grade: data.grade,
        subject: data.subject,
        studentCount: data.studentCount,
        activeTopic: data.activeTopic,
      });

      const assignPath = `classrooms/${cleanCode}/assignments`;
      const assignQuery = query(
        collection(db, assignPath),
        where('classCode', '==', cleanCode),
        limit(20)
      );
      const assignSnap = await getDocs(assignQuery).catch((err) =>
        handleFirestoreError(err, OperationType.LIST, assignPath)
      );

      const loaded: ClassAssignment[] = assignSnap.docs.map((d) => {
        const val = d.data();
        return {
          id: d.id,
          classCode: val.classCode,
          ownerId: val.ownerId,
          title: val.title,
          assignmentType: val.assignmentType,
          topic: val.topic,
          instructions: val.instructions,
          dueLabel: val.dueLabel,
          durationMinutes: val.durationMinutes,
          items: Array.isArray(val.items) ? val.items : [],
        };
      });
      setAssignments(loaded);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    joinWithCode(codeInput);
  };

  const handleCompleteAssignment = async (assignment: ClassAssignment) => {
    let correctCount = 0;
    let totalQuiz = 0;

    assignment.items.forEach((item, idx) => {
      if (item.options && item.options.length > 0) {
        totalQuiz += 1;
        const key = `${assignment.id}-${idx}`;
        if (selectedAnswers[key] === item.answer) {
          correctCount += 1;
        }
      }
    });

    const computedScore =
      totalQuiz > 0 ? Math.round((correctCount / totalQuiz) * 100) : 100;

    setCompletedAssignments((prev) => ({ ...prev, [assignment.id]: true }));

    // Save to Firestore if this is a live Firestore classroom and user is signed in
    if (
      classroom &&
      classroom.classCode !== SAMPLE_STUDENT_CLASSROOM.classCode &&
      user &&
      user.emailVerified
    ) {
      setSavingId(assignment.id);
      const subId = `${assignment.id}_${user.uid}`.slice(0, 128);
      const path = `classrooms/${classroom.classCode}/submissions/${subId}`;
      try {
        await setDoc(
          doc(db, 'classrooms', classroom.classCode, 'submissions', subId),
          {
            classCode: classroom.classCode,
            assignmentId: assignment.id,
            studentId: user.uid,
            studentName: (studentNameInput.trim() || user.displayName || 'Öğrenci').slice(0, 80),
            score: computedScore,
            totalQuestions: totalQuiz,
            completed: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
        );
        setSaveFeedback(`"${assignment.title}" çalışman öğretmenine iletildi.`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      } finally {
        setSavingId(null);
      }
    } else {
      setSaveFeedback(`"${assignment.title}" tekrarın tamamlandı.`);
    }
  };

  return (
    <div className="space-y-8">
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium text-[#0284C7]">
              Öğrenci Tekrar &amp; Ödev Alanı
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 text-balance">
              Ders kodunu gir, günün oyunlarını ve ödevlerini tekrar et.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
              Öğretmeninin paylaştığı sınıf koduyla dersteki etkinliklere, konu bilmecelerine ve ev tekrar testlerine hemen katıl.
            </p>

            <form onSubmit={handleJoinSubmit} className="flex flex-col sm:flex-row gap-3 pt-2">
              <input
                type="text"
                value={codeInput}
                maxLength={12}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="Örn: FEN5A2 veya ORNEK5"
                aria-label="Ders kodu"
                className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 bg-slate-50 font-mono text-base tracking-wider uppercase text-slate-900 placeholder:normal-case placeholder:tracking-normal placeholder:font-sans focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
              />
              <button
                type="submit"
                disabled={loading}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                {loading ? 'Aranıyor...' : 'Sınıfa Katıl'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-500">
              <span>Hemen denemek için örnek sınıf kodu:</span>
              <button
                type="button"
                onClick={() => {
                  setCodeInput('ORNEK5');
                  joinWithCode('ORNEK5');
                }}
                className="min-h-[36px] px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 font-mono font-semibold text-slate-800 transition-colors cursor-pointer"
              >
                ORNEK5
              </button>
            </div>

            {errorMsg && (
              <p role="alert" className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3">
                {errorMsg}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Öğrenci Adın ve İlerleme Kaydı
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Soruları ve bilmeceleri giriş yapmadan hemen çözebilirsin. Çözümlerini öğretmenine göndermek için Google hesabınla oturum açabilirsin.
            </p>
            <input
              type="text"
              value={studentNameInput}
              maxLength={80}
              onChange={(e) => setStudentNameInput(e.target.value)}
              placeholder="Adın ve Soyadın"
              aria-label="Öğrenci adı"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7]"
            />
            {!user ? (
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-[#0284C7]" />
                Ödev Teslimi İçin Google ile Giriş Yap
              </button>
            ) : (
              <p className="text-xs text-emerald-700 font-medium">
                Giriş yapıldı: {user.displayName || user.email}
              </p>
            )}
          </div>
        </div>
      </section>

      {classroom && (
        <section className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono font-semibold text-[#0284C7]">
                  Kod: {classroom.classCode}
                </span>
                <span aria-hidden="true">·</span>
                <span>{classroom.grade}</span>
                <span aria-hidden="true">·</span>
                <span>{classroom.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{classroom.teacherTitle}</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {classroom.className}
              </h2>
              <p className="text-sm text-slate-600">
                Güncel Ders Konusu: <strong className="font-medium text-slate-900">{classroom.activeTopic}</strong>
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-500">Aktif Etkinlik &amp; Ödev</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {assignments.length}
              </p>
            </div>
          </div>

          {saveFeedback && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{saveFeedback}</span>
            </div>
          )}

          {assignments.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Henüz yayınlanmış bir ödev yok
              </h3>
              <p className="text-sm text-slate-600">
                Öğretmenin yeni tekrar etkinliği veya soru seti gönderdiğinde burada görünecek.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {assignments.map((assign) => {
                const isDone = !!completedAssignments[assign.id];
                return (
                  <article
                    key={assign.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
                  >
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 text-xs text-slate-500">
                            <span className="font-medium text-[#0284C7]">
                              {TYPE_LABELS[assign.assignmentType] || 'Etkinlik'}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{assign.durationMinutes} dk</span>
                            <span aria-hidden="true">·</span>
                            <span>Teslim: {assign.dueLabel}</span>
                          </div>
                          <h3 className="font-display text-lg font-semibold text-slate-900 mt-1">
                            {assign.title}
                          </h3>
                        </div>
                        {isDone && (
                          <span className="text-xs font-medium text-emerald-700 flex items-center gap-1 shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            Tamamlandı
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {assign.instructions}
                      </p>

                      <div className="space-y-4 pt-2 border-t border-slate-100">
                        {assign.items.map((item, idx) => {
                          const key = `${assign.id}-${idx}`;
                          const chosen = selectedAnswers[key];
                          const isRiddle = !item.options || item.options.length === 0;
                          const isRevealed = !!revealedRiddles[key];

                          return (
                            <div key={key} className="space-y-2.5">
                              <p className="text-sm font-medium text-slate-900 leading-relaxed">
                                <span className="font-mono text-slate-400 mr-1.5">{idx + 1}.</span>
                                {item.prompt}
                              </p>

                              {!isRiddle && item.options ? (
                                <div className="space-y-1.5">
                                  {item.options.map((opt) => {
                                    const selected = chosen === opt;
                                    const correct = opt === item.answer;
                                    const showResult = !!chosen;
                                    let btnStyle =
                                      'border-slate-200 bg-slate-50/70 text-slate-800 hover:bg-slate-100';
                                    if (showResult && selected && correct) {
                                      btnStyle =
                                        'border-emerald-500 bg-emerald-50 text-emerald-900 font-medium';
                                    } else if (showResult && selected && !correct) {
                                      btnStyle = 'border-rose-400 bg-rose-50 text-rose-900';
                                    } else if (showResult && correct) {
                                      btnStyle = 'border-emerald-300 bg-emerald-50/60 text-emerald-900';
                                    }

                                    return (
                                      <button
                                        key={opt}
                                        type="button"
                                        onClick={() =>
                                          setSelectedAnswers((prev) => ({ ...prev, [key]: opt }))
                                        }
                                        className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-sm transition-colors cursor-pointer ${btnStyle}`}
                                      >
                                        {opt}
                                      </button>
                                    );
                                  })}
                                  {chosen && item.hintOrExplanation && (
                                    <p className="text-xs text-slate-600 pt-1">
                                      Açıklama: {item.hintOrExplanation}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <div className="space-y-2">
                                  {item.hintOrExplanation && (
                                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                                      <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                                      İpucu: {item.hintOrExplanation}
                                    </p>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setRevealedRiddles((prev) => ({
                                        ...prev,
                                        [key]: !prev[key],
                                      }))
                                    }
                                    className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    {isRevealed ? (
                                      <>
                                        <EyeOff className="w-3.5 h-3.5" />
                                        Cevabı Gizle
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-3.5 h-3.5" />
                                        Cevabı Gör
                                      </>
                                    )}
                                  </button>
                                  {isRevealed && (
                                    <p className="text-sm font-semibold text-emerald-700">
                                      Cevap: {item.answer}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={savingId === assign.id}
                      onClick={() => handleCompleteAssignment(assign)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <Sparkles className="w-4 h-4" />
                      {savingId === assign.id
                        ? 'Kaydediliyor...'
                        : isDone
                        ? 'Tekrarı Güncelle'
                        : 'Etkinliği Tamamladım'}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
