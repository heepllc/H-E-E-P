export type UserRole = 'admin' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
  avatarColor: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  points: number;
  duration?: string;
  createdAt: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
}

export interface Task {
  id: string;
  videoId?: string;
  title: string;
  description: string;
  questions: Question[];
  pointsPerQuestion: number;
  createdAt: string;
}

export interface TaskSubmission {
  id: string;
  taskId: string;
  userId: string;
  answers: number[];
  score: number;
  maxScore: number;
  submittedAt: string;
}

export interface VideoWatch {
  id: string;
  userId: string;
  videoId: string;
  watchedAt: string;
}

export interface Reward {
  id: string;
  title: string;
  description: string;
  month: string;
  minScore: number;
  emoji: string;
  createdAt: string;
}
