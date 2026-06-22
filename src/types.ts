export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  completedDate?: string;
}

export interface Habit {
  id: string;
  goalId?: string; // Links to a parent goal
  goalTitle?: string; // Cache parent goal title
  title: string;
  description: string;
  category: string;
  completedDates: string[]; // List of YYYY-MM-DD dates completed
  streak: number;
  bestStreak: number;
  lastCheckInDate?: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline: string; // YYYY-MM-DD
  priority: 'low' | 'medium' | 'high';
  archived: boolean;
  completed: boolean;
  milestones: Milestone[];
  progress: number; // 0 to 100 representing completed percentage
  createdAt: string; // YYYY-MM-DD
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string; // lucide icon name
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  maxProgress: number;
  criteria: string;
}

export interface SmartInsight {
  type: 'success' | 'warning' | 'info';
  text: string;
  details: string;
}

export interface DashboardStats {
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  goalCompletionRate: number;
  habitCompletionRate: number;
  productivityScore: number;
}
