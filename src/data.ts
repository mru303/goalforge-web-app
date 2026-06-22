import { Goal, Habit, Achievement, SmartInsight } from "./types";

// Helper to get relative date strings (e.g. "2026-06-22")
export function getRelativeDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split("T")[0];
}

export const INITIAL_GOALS: Goal[] = [];

export const INITIAL_HABITS: Habit[] = [];

export const INITIAL_ACHIEVEMENTS: Achievement[] = [
  {
    id: "ach-1",
    name: "Spark of Genesis",
    description: "Create your very first goal in GoalForge.",
    icon: "Target",
    unlocked: false,
    progress: 0,
    maxProgress: 1,
    criteria: "Create 1 Goal"
  },
  {
    id: "ach-2",
    name: "Consistency Architect",
    description: "Establish a 7-day completion streak on any habit.",
    icon: "Flame",
    unlocked: false,
    progress: 0,
    maxProgress: 7,
    criteria: "7 Day Habit Streak"
  },
  {
    id: "ach-3",
    name: "Milestone Sweeper",
    description: "Complete 5 different goal milestones.",
    icon: "Milestone",
    unlocked: false,
    progress: 0,
    maxProgress: 5,
    criteria: "Complete 5 Milestones"
  },
  {
    id: "ach-4",
    name: "Productivity Mastermind",
    description: "Reach an overall productivity score of 90 or more.",
    icon: "Award",
    unlocked: false,
    progress: 0,
    maxProgress: 90,
    criteria: "90+ Productivity Score"
  },
  {
    id: "ach-5",
    name: "Goal Forger Elite",
    description: "Complete 5 large-scale goals completely.",
    icon: "Crown",
    unlocked: false,
    progress: 0,
    maxProgress: 5,
    criteria: "Complete 5 Goals"
  }
];

export const INITIAL_INSIGHTS: SmartInsight[] = [
  {
    type: "info",
    text: "Welcome to your Productivity Engine!",
    details: "Inputs are fully cleared. Add some personal high-level visions or daily habits to begin compiling progress maps."
  }
];
