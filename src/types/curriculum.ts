export type GameCategory = 'hareketli' | 'takim' | 'bilgi' | 'yaratici';

export interface MaterialItem {
  item: string;
  quantityNote: string;
  perStudent?: number;
  perGroup?: number;
}

export interface TopicQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'Kolay' | 'Orta' | 'Zor' | string;
}

export interface TopicRiddle {
  id: string;
  riddle: string;
  hint: string;
  answer: string;
}

export interface ClassroomGame {
  id: string;
  title: string;
  category: GameCategory;
  summary: string;
  durationMinutes: number; // Strictly <= 40 minutes (1 class hour)
  minStudents: number;
  maxStudents: number;
  seatingFormat: string;
  zeroPrep: boolean;
  grade: string;
  subject: string;
  topicTags: string[];
  steps: string[];
  materials: MaterialItem[];
  teacherTip: string;
  imageUrl?: string;
}

export interface AnnualPlanEntry {
  id: string;
  grade: string;
  subject: string;
  weekLabel: string;
  annualUnit: string;
  dailyTopic: string;
  objective: string;
  recommendedGameIds: string[];
  questions: TopicQuestion[];
  riddles: TopicRiddle[];
  homeworkSuggestion: {
    title: string;
    instructions: string;
    durationMinutes: number;
  };
}

export interface AbsentNoteEntry {
  id: string;
  teacherId: string;
  classLabel: string;
  studentName: string;
  dateKey: string;
  note?: string;
  resolved: boolean;
}

export interface ClassroomRoom {
  classCode: string;
  ownerId: string;
  teacherTitle: string;
  className: string;
  grade: string;
  subject: string;
  studentCount: number;
  activeTopic: string;
}

export type AssignmentType = 'tekrar' | 'odev' | 'bilmece' | 'soru';

export interface AssignmentPayloadItem {
  prompt: string;
  options?: string[];
  answer: string;
  hintOrExplanation?: string;
}

export interface ClassAssignment {
  id: string;
  classCode: string;
  ownerId: string;
  title: string;
  assignmentType: AssignmentType;
  topic: string;
  instructions: string;
  dueLabel: string;
  durationMinutes: number;
  items: AssignmentPayloadItem[];
}

export interface StudentSubmission {
  id: string;
  classCode: string;
  assignmentId: string;
  studentId: string;
  studentName: string;
  score: number;
  totalQuestions: number;
  completed: boolean;
}

export interface GeneratedLessonPack {
  games: Array<{
    title: string;
    category: GameCategory;
    summary: string;
    durationMinutes: number;
    minStudents: number;
    maxStudents: number;
    seatingFormat: string;
    zeroPrep: boolean;
    steps: string[];
    materials: MaterialItem[];
    teacherTip: string;
  }>;
  questions: Array<{
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    difficulty: string;
  }>;
  riddles: Array<{
    riddle: string;
    hint: string;
    answer: string;
  }>;
  homeworkSuggestion: {
    title: string;
    instructions: string;
    durationMinutes: number;
  };
}
