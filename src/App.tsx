import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { BookOpen, Gamepad2, Heart, HelpCircle, LogIn, LogOut, QrCode } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StudentPortal } from './components/StudentPortal';
import { TeacherWorkspace } from './components/TeacherWorkspace';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './lib/firebase';
import {
  AbsentNoteEntry,
  ClassAssignment,
  ClassroomGame,
  ClassroomRoom,
  StudentSubmission,
} from './types/curriculum';

const LOCAL_NOTES_KEY = 'dersatolyesi_absent_notes_v1';
const LOCAL_FAVS_KEY = 'dersatolyesi_favorite_games_v1';

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function MainApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [viewMode, setViewMode] = useState<'teacher' | 'student'>('teacher');
  const [activeMobileTab, setActiveMobileTab] = useState<
    'oyunlar' | 'sorular' | 'kodlar' | 'favoriler'
  >('oyunlar');

  // Persistent state
  const [absentNotes, setAbsentNotes] = useState<AbsentNoteEntry[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_NOTES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [favoriteGameIds, setFavoriteGameIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_FAVS_KEY);
      return raw ? JSON.parse(raw) : ['game-gunes-yorunge', 'game-kesir-pazari'];
    } catch {
      return ['game-gunes-yorunge', 'game-kesir-pazari'];
    }
  });
  const [classrooms, setClassrooms] = useState<ClassroomRoom[]>([]);
  const [assignmentsByRoom, setAssignmentsByRoom] = useState<Record<string, ClassAssignment[]>>({});
  const [submissionsByRoom, setSubmissionsByRoom] = useState<Record<string, StudentSubmission[]>>({});
  const [authPromptMsg, setAuthPromptMsg] = useState<string | null>(null);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser && nextUser.emailVerified) {
        try {
          await setDoc(
            doc(db, 'teachers', nextUser.uid),
            {
              uid: nextUser.uid,
              displayName: (nextUser.displayName || 'Öğretmen').slice(0, 100),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `teachers/${nextUser.uid}`);
        }
      }
    });
    return unsub;
  }, []);

  // Load teacher's private absent notes, favorites, and classrooms when signed in
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    const uid = user.uid;
    const notesPath = `teachers/${uid}/absentNotes`;
    const notesQuery = query(collection(db, notesPath), limit(50));
    const unsubNotes = onSnapshot(
      notesQuery,
      (snap) => {
        const list: AbsentNoteEntry[] = snap.docs.map((d) => {
          const v = d.data();
          return {
            id: d.id,
            teacherId: v.teacherId,
            classLabel: v.classLabel,
            studentName: v.studentName,
            dateKey: v.dateKey,
            note: v.note,
            resolved: Boolean(v.resolved),
          };
        });
        setAbsentNotes(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, notesPath)
    );

    const favsPath = `teachers/${uid}/favorites`;
    const favsQuery = query(collection(db, favsPath), limit(50));
    const unsubFavs = onSnapshot(
      favsQuery,
      (snap) => {
        setFavoriteGameIds(snap.docs.map((d) => d.data().gameId as string));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, favsPath)
    );

    const loadRooms = async () => {
      const roomsPath = 'classrooms';
      try {
        const q = query(
          collection(db, roomsPath),
          where('ownerId', '==', uid),
          limit(20)
        );
        const snap = await getDocs(q);
        const loadedRooms: ClassroomRoom[] = snap.docs.map((d) => {
          const v = d.data();
          return {
            classCode: v.classCode,
            ownerId: v.ownerId,
            teacherTitle: v.teacherTitle,
            className: v.className,
            grade: v.grade,
            subject: v.subject,
            studentCount: v.studentCount,
            activeTopic: v.activeTopic,
          };
        });
        setClassrooms(loadedRooms);

        for (const r of loadedRooms) {
          const aPath = `classrooms/${r.classCode}/assignments`;
          const aSnap = await getDocs(
            query(collection(db, aPath), where('classCode', '==', r.classCode), limit(20))
          );
          const aList: ClassAssignment[] = aSnap.docs.map((d) => {
            const v = d.data();
            return {
              id: d.id,
              classCode: v.classCode,
              ownerId: v.ownerId,
              title: v.title,
              assignmentType: v.assignmentType,
              topic: v.topic,
              instructions: v.instructions,
              dueLabel: v.dueLabel,
              durationMinutes: v.durationMinutes,
              items: Array.isArray(v.items) ? v.items : [],
            };
          });
          setAssignmentsByRoom((prev) => ({ ...prev, [r.classCode]: aList }));

          const sPath = `classrooms/${r.classCode}/submissions`;
          const sSnap = await getDocs(
            query(collection(db, sPath), where('classCode', '==', r.classCode), limit(50))
          );
          const sList: StudentSubmission[] = sSnap.docs.map((d) => {
            const v = d.data();
            return {
              id: d.id,
              classCode: v.classCode,
              assignmentId: v.assignmentId,
              studentId: v.studentId,
              studentName: v.studentName,
              score: v.score,
              totalQuestions: v.totalQuestions,
              completed: Boolean(v.completed),
            };
          });
          setSubmissionsByRoom((prev) => ({ ...prev, [r.classCode]: sList }));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, roomsPath);
      }
    };

    loadRooms();

    return () => {
      unsubNotes();
      unsubFavs();
    };
  }, [authReady, user]);

  // Persist local notes/favorites when not signed in
  useEffect(() => {
    if (!user) {
      localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(absentNotes));
    }
  }, [absentNotes, user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem(LOCAL_FAVS_KEY, JSON.stringify(favoriteGameIds));
    }
  }, [favoriteGameIds, user]);

  const handleAddAbsentNote = async (studentName: string, classLabel: string) => {
    const dateKey = getTodayKey();
    if (user && user.emailVerified) {
      const path = `teachers/${user.uid}/absentNotes`;
      try {
        await addDoc(collection(db, path), {
          teacherId: user.uid,
          classLabel: classLabel.slice(0, 40),
          studentName: studentName.slice(0, 80),
          dateKey,
          resolved: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } else {
      const newEntry: AbsentNoteEntry = {
        id: `local-${Date.now()}`,
        teacherId: 'local',
        classLabel,
        studentName,
        dateKey,
        resolved: false,
      };
      setAbsentNotes((prev) => [newEntry, ...prev]);
    }
  };

  const handleToggleAbsentResolved = async (note: AbsentNoteEntry) => {
    if (user && user.emailVerified) {
      const path = `teachers/${user.uid}/absentNotes/${note.id}`;
      try {
        await updateDoc(doc(db, 'teachers', user.uid, 'absentNotes', note.id), {
          resolved: !note.resolved,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    } else {
      setAbsentNotes((prev) =>
        prev.map((n) => (n.id === note.id ? { ...n, resolved: !n.resolved } : n))
      );
    }
  };

  const handleDeleteAbsentNote = async (noteId: string) => {
    if (user && user.emailVerified) {
      const path = `teachers/${user.uid}/absentNotes/${noteId}`;
      try {
        await deleteDoc(doc(db, 'teachers', user.uid, 'absentNotes', noteId));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    } else {
      setAbsentNotes((prev) => prev.filter((n) => n.id !== noteId));
    }
  };

  const handleToggleFavorite = async (game: ClassroomGame) => {
    const isFav = favoriteGameIds.includes(game.id);
    if (user && user.emailVerified) {
      const safeId = game.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
      const path = `teachers/${user.uid}/favorites/${safeId}`;
      try {
        if (isFav) {
          await deleteDoc(doc(db, 'teachers', user.uid, 'favorites', safeId));
        } else {
          await setDoc(doc(db, 'teachers', user.uid, 'favorites', safeId), {
            teacherId: user.uid,
            gameId: safeId,
            gameTitle: game.title.slice(0, 140),
            subject: game.subject.slice(0, 64),
            grade: game.grade.slice(0, 32),
            durationMinutes: Math.min(Math.max(game.durationMinutes, 1), 40),
            createdAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    } else {
      setFavoriteGameIds((prev) =>
        isFav ? prev.filter((id) => id !== game.id) : [...prev, game.id]
      );
    }
  };

  const handleRequireSignIn = async () => {
    setAuthPromptMsg('Sınıf kodu oluşturmak, ödev yayınlamak ve plan kaydetmek için Google hesabınızla giriş yapın.');
    try {
      await signInWithGoogle();
      setAuthPromptMsg(null);
    } catch {
      // User closed popup
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24 lg:pb-12">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setViewMode('teacher');
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            DersAtölyesi
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => {
                setViewMode('teacher');
                document.getElementById('plan-oyunlar')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Plan ve Oyunlar
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('teacher');
                window.setTimeout(
                  () => document.getElementById('sorular-bilmeceler')?.scrollIntoView({ behavior: 'smooth' }),
                  50
                );
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sorular ve Bilmeceler
            </button>
            <button
              type="button"
              onClick={() => {
                setViewMode('teacher');
                window.setTimeout(
                  () => document.getElementById('sinif-kodlari')?.scrollIntoView({ behavior: 'smooth' }),
                  50
                );
              }}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sınıf Kodları
            </button>
            <button
              type="button"
              onClick={() => setViewMode('student')}
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Öğrenci Katılımı
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            {user ? (
              <button
                type="button"
                onClick={() => signOutUser()}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="max-w-[120px] truncate">{user.displayName || 'Hesabım'}</span>
                <LogOut className="w-3.5 h-3.5 text-slate-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => signInWithGoogle()}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Google ile Giriş
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Workspace Role Switcher below the header (not inside header per Top Bar Contract) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex p-1 bg-slate-200/70 rounded-xl self-start">
            <button
              type="button"
              onClick={() => setViewMode('teacher')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'teacher'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Öğretmen Rehberi
            </button>
            <button
              type="button"
              onClick={() => setViewMode('student')}
              className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                viewMode === 'student'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Öğrenci Girişi (Ders Kodu)
            </button>
          </div>

          <p className="text-xs text-slate-500">
            {viewMode === 'teacher'
              ? '1 ders saati (≤ 40 dk) uyumlu oyunlar, malzemeler ve sınıf notları'
              : 'Öğretmeninin verdiği ders koduyla ödev ve tekrar etkinliklerine katıl'}
          </p>
        </div>

        {authPromptMsg && (
          <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm text-[#0369A1] flex items-center justify-between gap-3">
            <span>{authPromptMsg}</span>
            <button
              type="button"
              onClick={() => setAuthPromptMsg(null)}
              className="text-xs font-medium underline cursor-pointer shrink-0"
            >
              Kapat
            </button>
          </div>
        )}

        {viewMode === 'teacher' ? (
          <TeacherWorkspace
            user={user}
            activeMobileTab={activeMobileTab}
            absentNotes={absentNotes}
            onAddAbsentNote={handleAddAbsentNote}
            onToggleAbsentResolved={handleToggleAbsentResolved}
            onDeleteAbsentNote={handleDeleteAbsentNote}
            favoriteGameIds={favoriteGameIds}
            onToggleFavorite={handleToggleFavorite}
            classrooms={classrooms}
            onClassroomsChange={setClassrooms}
            assignmentsByRoom={assignmentsByRoom}
            onAssignmentsChange={(code, list) =>
              setAssignmentsByRoom((prev) => ({ ...prev, [code]: list }))
            }
            submissionsByRoom={submissionsByRoom}
            onRequireSignIn={handleRequireSignIn}
          />
        ) : (
          <StudentPortal user={user} />
        )}
      </main>

      {/* Fixed Mobile Bottom Thumb-Zone Navigation (strictly <= 64px height, < 10% mobile viewport) */}
      {viewMode === 'teacher' && (
        <nav
          aria-label="Mobil hızlı gezinme"
          className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200"
        >
          <div className="grid grid-cols-4 h-16 items-center">
            {(
              [
                { id: 'oyunlar', label: 'Oyunlar', icon: Gamepad2 },
                { id: 'sorular', label: 'Sorular', icon: HelpCircle },
                { id: 'kodlar', label: 'Ders Kodu', icon: QrCode },
                { id: 'favoriler', label: 'Favoriler', icon: Heart },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeMobileTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveMobileTab(tab.id)}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    active ? 'text-[#0284C7]' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${active ? 'stroke-[2.2]' : ''}`} />
                  <span className="text-[11px] font-medium tracking-tight">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {viewMode === 'student' && (
        <nav
          aria-label="Mobil görünüm geçişi"
          className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200"
        >
          <div className="grid grid-cols-2 h-16 items-center">
            <button
              type="button"
              onClick={() => setViewMode('teacher')}
              className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-600 cursor-pointer"
            >
              <BookOpen className="w-5 h-5" />
              <span className="text-[11px] font-medium">Öğretmen Rehberi</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('student')}
              className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#0284C7] cursor-pointer"
            >
              <QrCode className="w-5 h-5" />
              <span className="text-[11px] font-medium">Öğrenci Alanı</span>
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
