import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Target, 
  Flame, 
  BarChart3, 
  Calendar, 
  Award, 
  Compass, 
  Sparkles, 
  X,
  Plus,
  Grid,
  TrendingUp,
  BrainCircuit,
  Info
} from "lucide-react";

import { Goal, Habit, Achievement, SmartInsight, DashboardStats, Milestone } from "./types";
import { 
  INITIAL_GOALS, 
  INITIAL_HABITS, 
  INITIAL_ACHIEVEMENTS, 
  INITIAL_INSIGHTS 
} from "./data";

// Import modular sub-components
import { Dashboard } from "./components/Dashboard";
import { GoalManager } from "./components/GoalManager";
import { HabitTracker } from "./components/HabitTracker";
import { Analytics } from "./components/Analytics";
import { CalendarView } from "./components/CalendarView";
import { Achievements } from "./components/Achievements";
import { AIAssistant } from "./components/AIAssistant";
import { SmartInsightsView } from "./components/SmartInsightsView";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Load state from LocalStorage or seed with rich Initial Sample Data
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem("goalforge_goals");
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem("goalforge_habits");
    return saved ? JSON.parse(saved) : INITIAL_HABITS;
  });

  const [achievements, setAchievements] = useState<Achievement[]>(() => {
    const saved = localStorage.getItem("goalforge_achievements");
    return saved ? JSON.parse(saved) : INITIAL_ACHIEVEMENTS;
  });

  const [insights, setInsights] = useState<SmartInsight[]>(() => {
    const saved = localStorage.getItem("goalforge_insights");
    return saved ? JSON.parse(saved) : INITIAL_INSIGHTS;
  });

  // Simple modal toggle for Quick Add Goal from Dashboard
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [qaTitle, setQaTitle] = useState("");
  const [qaCategory, setQaCategory] = useState("Development");
  const [qaDeadline, setQaDeadline] = useState("");
  const [qaPriority, setQaPriority] = useState<'low' | 'medium' | 'high'>("medium");

  // Force clean slate for users with old cached mock data
  useEffect(() => {
    const isCleaned = localStorage.getItem("goalforge_clean_v1");
    if (!isCleaned) {
      localStorage.setItem("goalforge_goals", JSON.stringify(INITIAL_GOALS));
      localStorage.setItem("goalforge_habits", JSON.stringify(INITIAL_HABITS));
      localStorage.setItem("goalforge_achievements", JSON.stringify(INITIAL_ACHIEVEMENTS));
      localStorage.setItem("goalforge_insights", JSON.stringify(INITIAL_INSIGHTS));
      localStorage.setItem("goalforge_clean_v1", "true");
      
      setGoals(INITIAL_GOALS);
      setHabits(INITIAL_HABITS);
      setAchievements(INITIAL_ACHIEVEMENTS);
      setInsights(INITIAL_INSIGHTS);
    }
  }, []);

  // Save changes to localStorage automatically on state developments
  useEffect(() => {
    localStorage.setItem("goalforge_goals", JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem("goalforge_habits", JSON.stringify(habits));
  }, [habits]);

  useEffect(() => {
    localStorage.setItem("goalforge_achievements", JSON.stringify(achievements));
  }, [achievements]);

  useEffect(() => {
    localStorage.setItem("goalforge_insights", JSON.stringify(insights));
  }, [insights]);


  // Robust Streak Calculation Algorithm
  const calculateStreak = (completedDates: string[]): number => {
    if (completedDates.length === 0) return 0;
    
    // De-duplicate & Sort in descending order
    const uniqueDates = Array.from(new Set(completedDates));
    const sorted = [...uniqueDates].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
    
    const todayStr = new Date().toISOString().split("T")[0];
    const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    
    // If last checkin is neither today nor yesterday, streak is broken
    if (sorted[0] !== todayStr && sorted[0] !== yesterdayStr) {
      return 0;
    }
    
    let streak = 0;
    let currentRef = new Date(sorted[0]);
    
    for (let i = 0; i < sorted.length; i++) {
      const itemDate = new Date(sorted[i]);
      if (i > 0) {
        const prevDate = new Date(sorted[i - 1]);
        const checkDiff = Math.abs(prevDate.getTime() - itemDate.getTime());
        const checkDiffDays = Math.round(checkDiff / 86400000);
        if (checkDiffDays === 0) continue; // Skip duplicates
      }
      
      const diff = Math.abs(currentRef.getTime() - itemDate.getTime());
      const diffDays = Math.round(diff / 86400000);
      
      if (diffDays <= 1) {
        streak++;
        currentRef = itemDate;
      } else {
        break;
      }
    }
    return streak;
  };

  // Stats computation engine
  const computeStats = (): DashboardStats => {
    const totalGoals = goals.length;
    const completedGoals = goals.filter(g => g.completed).length;
    const activeGoals = goals.filter(g => !g.completed && !g.archived).length;
    
    // Goal Completion rate
    const goalCompletionRate = totalGoals > 0 
      ? Math.round((completedGoals / totalGoals) * 100) 
      : 0;

    // Habits completeness / consistency index (avg completion percent in past 7 days across all habits)
    let totalHabitAccuracySum = 0;
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split("T")[0];
    });

    habits.forEach(h => {
      const completedCount = h.completedDates.filter(d => last7Days.includes(d)).length;
      const accuracy = (completedCount / 7) * 100;
      totalHabitAccuracySum += accuracy;
    });

    const habitCompletionRate = habits.length > 0
      ? Math.round(totalHabitAccuracySum / habits.length)
      : 0;

    // Productivity score metric
    // Combines elements: 40% average completion of goals, 40% habits index, 20% achievement unlock ratio
    const avgGoalProgressSum = goals.reduce((acc, curr) => acc + curr.progress, 0);
    const avgGoalProgress = totalGoals > 0 ? (avgGoalProgressSum / totalGoals) : 0;
    
    const unlockedAchievementsCount = achievements.filter(a => a.unlocked).length;
    const achievementRatio = achievements.length > 0 
      ? (unlockedAchievementsCount / achievements.length) * 100 
      : 0;

    const productivityScore = Math.min(100, Math.round(
      (avgGoalProgress * 0.45) + 
      (habitCompletionRate * 0.4) + 
      (achievementRatio * 0.15)
    ));

    return {
      totalGoals,
      activeGoals,
      completedGoals,
      goalCompletionRate,
      habitCompletionRate,
      productivityScore
    };
  };

  const stats = computeStats();

  // Dynamic Badges/Achievements check engine
  useEffect(() => {
    const maxHabitStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);
    const totalCompletedMilestones = goals.reduce((sum, g) => sum + g.milestones.filter(m => m.completed).length, 0);
    const totalCompletedGoals = goals.filter(g => g.completed).length;

    let updated = false;
    const isTodayStr = new Date().toISOString().split("T")[0];

    const copyAchievements = achievements.map(ach => {
      let progressVal = ach.progress;
      let unlockedState = ach.unlocked;

      if (ach.id === "ach-1") { // Spark of Genesis
        progressVal = goals.length;
        if (!unlockedState && progressVal >= 1) {
          unlockedState = true;
          updated = true;
        }
      }
      else if (ach.id === "ach-2") { // Consistency Architect
        progressVal = maxHabitStreak;
        if (!unlockedState && progressVal >= 7) {
          unlockedState = true;
          updated = true;
        }
      }
      else if (ach.id === "ach-3") { // Milestone Sweeper
        progressVal = totalCompletedMilestones;
        if (!unlockedState && progressVal >= 5) {
          unlockedState = true;
          updated = true;
        }
      }
      else if (ach.id === "ach-4") { // Productivity Mastermind
        progressVal = stats.productivityScore;
        if (!unlockedState && progressVal >= 90) {
          unlockedState = true;
          updated = true;
        }
      }
      else if (ach.id === "ach-5") { // Goal Forger Elite
        progressVal = totalCompletedGoals;
        if (!unlockedState && progressVal >= 5) {
          unlockedState = true;
          updated = true;
        }
      }

      return {
        ...ach,
        progress: progressVal,
        unlocked: unlockedState,
        unlockedAt: unlockedState && !ach.unlocked ? isTodayStr : ach.unlockedAt
      };
    });

    if (updated) {
      setAchievements(copyAchievements);
    }
  }, [goals, habits, stats.productivityScore]);


  // Goal Management Action Handlers
  const handleAddGoal = (blueprint: Omit<Goal, 'id' | 'progress' | 'createdAt'>) => {
    const newGoal: Goal = {
      ...blueprint,
      id: `goal-${Date.now()}`,
      progress: blueprint.milestones.length > 0
        ? Math.round((blueprint.milestones.filter(m => m.completed).length / blueprint.milestones.length) * 100)
        : 0,
      createdAt: new Date().toISOString().split("T")[0],
    };
    
    // Inject unique ids to nested milestones
    newGoal.milestones = newGoal.milestones.map((m, idx) => ({
      ...m,
      id: `${newGoal.id}-ms-${idx}`
    }));

    setGoals([newGoal, ...goals]);
  };

  const handleUpdateGoal = (goalId: string, updates: Partial<Goal>) => {
    setGoals(goals.map(g => {
      if (g.id !== goalId) return g;
      const combined = { ...g, ...updates };
      // Force completion if progress is 100% or explicitly checked completes
      if (combined.progress === 100 || updates.completed) {
        combined.completed = true;
      } else {
        combined.completed = false;
      }
      return combined;
    }));
  };

  const handleDeleteGoal = (goalId: string) => {
    setGoals(goals.filter(g => g.id !== goalId));
  };

  // Milestone toggling recalculates progress ratio
  const handleToggleMilestone = (goalId: string, milestoneId: string) => {
    setGoals(goals.map(g => {
      if (g.id !== goalId) return g;

      const updatedMilestones = g.milestones.map(m => {
        if (m.id !== milestoneId) return m;
        const newCompleted = !m.completed;
        return {
          ...m,
          completed: newCompleted,
          completedDate: newCompleted ? new Date().toISOString().split("T")[0] : undefined
        };
      });

      const completedCount = updatedMilestones.filter(m => m.completed).length;
      const progress = updatedMilestones.length > 0 
        ? Math.round((completedCount / updatedMilestones.length) * 100) 
        : 0;

      return {
        ...g,
        milestones: updatedMilestones,
        progress,
        completed: progress === 100
      };
    }));
  };

  const handleAddMilestone = (goalId: string, mTitle: string) => {
    setGoals(goals.map(g => {
      if (g.id !== goalId) return g;

      const newMilestone: Milestone = {
        id: `${goalId}-ms-${Date.now()}`,
        title: mTitle,
        completed: false
      };

      const updatedMilestones = [...g.milestones, newMilestone];
      const completedCount = updatedMilestones.filter(m => m.completed).length;
      const progress = Math.round((completedCount / updatedMilestones.length) * 100);

      return {
        ...g,
        milestones: updatedMilestones,
        progress,
        completed: progress === 100
      };
    }));
  };


  // Habits Tracking Action Handlers
  const handleAddHabit = (blueprint: Omit<Habit, 'id' | 'completedDates' | 'streak' | 'bestStreak'>) => {
    const newHabit: Habit = {
      ...blueprint,
      id: `habit-${Date.now()}`,
      completedDates: [],
      streak: 0,
      bestStreak: 0
    };
    setHabits([newHabit, ...habits]);
  };

  const handleCheckInHabit = (habitId: string, dateStr?: string) => {
    const queryDate = dateStr || new Date().toISOString().split("T")[0];

    setHabits(habits.map(h => {
      if (h.id !== habitId) return h;

      const isCompleted = h.completedDates.includes(queryDate);
      let updatedDates = [];

      if (isCompleted) {
        updatedDates = h.completedDates.filter(d => d !== queryDate);
      } else {
        updatedDates = [queryDate, ...h.completedDates];
      }

      const calculatedStreakVal = calculateStreak(updatedDates);
      const isRecordStreak = calculatedStreakVal > h.bestStreak;

      return {
        ...h,
        completedDates: updatedDates,
        streak: calculatedStreakVal,
        bestStreak: isRecordStreak ? calculatedStreakVal : h.bestStreak,
        lastCheckInDate: isCompleted ? (h.lastCheckInDate === queryDate ? undefined : h.lastCheckInDate) : queryDate
      };
    }));
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits(habits.filter(h => h.id !== habitId));
  };


  // Dynamic goal & habit import from AI Generation results
  const handleImportGoal = (
    importedGoal: Omit<Goal, 'id' | 'progress' | 'createdAt'>, 
    importedHabit?: Omit<Habit, 'id' | 'completedDates' | 'streak' | 'bestStreak'>
  ) => {
    // 1. First add goal to structure
    const goalId = `goal-${Date.now()}`;
    const newGoal: Goal = {
      ...importedGoal,
      id: goalId,
      progress: 0,
      createdAt: new Date().toISOString().split("T")[0],
    };

    newGoal.milestones = newGoal.milestones.map((m, idx) => ({
      ...m,
      id: `${goalId}-ms-${idx}`
    }));

    // 2. If supporting habit exists, add it as linked!
    let updatedHabits = [...habits];
    if (importedHabit) {
      const newHabit: Habit = {
        ...importedHabit,
        id: `habit-${Date.now() + 1}`,
        goalId,
        goalTitle: newGoal.title,
        completedDates: [],
        streak: 0,
        bestStreak: 0
      };
      updatedHabits = [newHabit, ...updatedHabits];
    }

    setGoals([newGoal, ...goals]);
    setHabits(updatedHabits);
  };


  // Navigation and Quick Modal action handlers
  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaTitle.trim() || !qaDeadline) return;

    handleAddGoal({
      title: qaTitle,
      description: "Quick forged objective",
      category: qaCategory,
      deadline: qaDeadline,
      priority: qaPriority,
      archived: false,
      completed: false,
      milestones: []
    });

    setQaTitle("");
    setQaDeadline("");
    setQuickAddOpen(false);
    setActiveTab("goals");
  };

  return (
    <div className="min-h-screen bg-[#0B0E14] text-slate-200 flex flex-col font-sans" id="applet-main-window">
      
      {/* Top Banner Navigation Header */}
      <header className="border-b border-slate-800 bg-[#0B0E14] backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between" id="applet-topbar">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 animate-float">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-mono tracking-widest text-indigo-400 font-bold">WORKSPACE DIRECTORY</span>
            <div className="text-lg font-display font-bold tracking-tight text-white flex items-center gap-2">
              GoalForge <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 font-mono px-1.5 py-0.5 rounded uppercase font-bold tracking-wide">Pro Active</span>
            </div>
          </div>
        </div>

        {/* Global info metrics */}
        <div className="hidden md:flex items-center gap-6 text-xs font-mono">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900/40 border border-slate-800 rounded-lg">
            <Flame className="w-4 h-4 text-amber-500 fill-amber-500/10" />
            <span className="text-gray-400">Total Score:</span>
            <strong className="text-white">{stats.productivityScore}</strong>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-900/40 border border-slate-800 rounded-lg">
            <Target className="w-4 h-4 text-indigo-400" />
            <span className="text-gray-400">Active Objectives:</span>
            <strong className="text-white">{stats.activeGoals}</strong>
          </div>
        </div>
      </header>

      {/* Main Full-Scale Frame */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* Left Side Tab Navigation Column */}
        <aside className="lg:w-64 bg-[#0F111A] border-r border-slate-800 p-4 shrink-0 flex flex-row lg:flex-col gap-1 lg:gap-2 overflow-x-auto lg:overflow-x-visible pb-3 lg:pb-4 justify-start" id="applet-sidebar">
          
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer ${
              activeTab === "dashboard" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <Grid className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setActiveTab("goals")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer ${
              activeTab === "goals" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <Target className="w-4 h-4 shrink-0" />
            <span>Goal Workspace</span>
          </button>

          <button
            onClick={() => setActiveTab("habits")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer ${
              activeTab === "habits" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <Flame className="w-4 h-4 shrink-0" />
            <span>Habits Registry</span>
          </button>

          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer ${
              activeTab === "analytics" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab("calendar")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer ${
              activeTab === "calendar" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <Calendar className="w-4 h-4 shrink-0" />
            <span>Calendar</span>
          </button>

          <button
            onClick={() => setActiveTab("achievements")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer ${
              activeTab === "achievements" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>Trophy Room</span>
          </button>

          {/* AI tab separator */}
          <div className="hidden lg:block h-[1px] bg-slate-800 my-2" />

          {/* AI Assistant tab */}
          <button
            onClick={() => setActiveTab("ai-assistant")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer relative overflow-hidden ${
              activeTab === "ai-assistant" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="relative z-10">AI Breakdown</span>
          </button>

          {/* Coach insights tab */}
          <button
            onClick={() => setActiveTab("insights")}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium tracking-wide transition-all uppercase font-mono shrink-0 cursor-pointer relative overflow-hidden ${
              activeTab === "insights" 
                ? "bg-slate-800 text-white border-l-2 border-indigo-500 pl-3.5 font-semibold" 
                : "text-slate-400 hover:text-white hover:bg-slate-800/40"
            }`}
          >
            <BrainCircuit className="w-4 h-4 text-indigo-400 shrink-0" />
            <span className="relative z-10">Coach Insights</span>
          </button>

          {/* Sidebar Pro footer badge widget */}
          <div className="hidden lg:block mt-auto pt-4 border-t border-slate-800">
            <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-3.5">
              <p className="text-[10px] font-bold font-mono text-indigo-400 uppercase tracking-widest mb-1">Active Forge Pro</p>
              <p className="text-xs text-slate-300 font-medium">Level 24 Productivity Master</p>
              <div className="w-full h-1 bg-slate-800 rounded-full mt-2.5 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full" style={{ width: "72%" }}></div>
              </div>
            </div>
          </div>

        </aside>

        {/* Central Component Canvas View */}
        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto" id="applet-central-viewport">
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "dashboard" && (
                <Dashboard 
                  goals={goals}
                  habits={habits}
                  stats={stats}
                  onNavigate={setActiveTab}
                  onQuickAdd={() => setQuickAddOpen(true)}
                  onCheckInHabit={(hId) => handleCheckInHabit(hId)}
                />
              )}

              {activeTab === "goals" && (
                <GoalManager
                  goals={goals}
                  habits={habits}
                  onAddGoal={handleAddGoal}
                  onUpdateGoal={handleUpdateGoal}
                  onDeleteGoal={handleDeleteGoal}
                  onToggleMilestone={handleToggleMilestone}
                  onAddMilestone={handleAddMilestone}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === "habits" && (
                <HabitTracker
                  habits={habits}
                  goals={goals}
                  onAddHabit={handleAddHabit}
                  onCheckInHabit={handleCheckInHabit}
                  onDeleteHabit={handleDeleteHabit}
                />
              )}

              {activeTab === "analytics" && (
                <Analytics 
                  goals={goals}
                  habits={habits}
                  stats={stats}
                />
              )}

              {activeTab === "calendar" && (
                <CalendarView 
                  goals={goals}
                  habits={habits}
                />
              )}

              {activeTab === "achievements" && (
                <Achievements 
                  achievements={achievements}
                />
              )}

              {activeTab === "ai-assistant" && (
                <AIAssistant 
                  onImportGoal={handleImportGoal}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === "insights" && (
                <SmartInsightsView
                  insights={insights}
                  goals={goals}
                  habits={habits}
                  onUpdateInsights={setInsights}
                />
              )}

            </motion.div>
          </AnimatePresence>

        </main>

      </div>

      {/* Quick Add Goal Overlay Modal */}
      <AnimatePresence>
        {quickAddOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <motion.form
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onSubmit={handleQuickAddSubmit}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-4 relative"
            >
              <button 
                type="button"
                onClick={() => setQuickAddOpen(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-lg font-display font-bold text-white mb-2">Quick Forge</h2>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-mono">Vision Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Complete advanced D3 course"
                  value={qaTitle}
                  onChange={e => setQaTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-sm text-white placeholder-gray-600 rounded-lg focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-mono">Target Category</label>
                <select
                  value={qaCategory}
                  onChange={e => setQaCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-sm text-white focus:outline-none rounded-lg"
                >
                  <option value="Development">Development</option>
                  <option value="Career">Career</option>
                  <option value="Health & Fitness">Health & Fitness</option>
                  <option value="Learning">Learning</option>
                  <option value="Finance">Finance</option>
                  <option value="Lifestyle">Lifestyle</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-mono">Target Deadline *</label>
                <input
                  type="date"
                  required
                  value={qaDeadline}
                  onChange={e => setQaDeadline(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-850 px-3 py-2 text-sm text-white focus:outline-none rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-mono">Priority</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setQaPriority(p)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold border ${
                        qaPriority === p 
                          ? "bg-indigo-500/15 border-indigo-500 text-indigo-300"
                          : "bg-slate-950 border-slate-850 text-gray-500"
                      }`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(false)}
                  className="px-4 py-2 hover:bg-slate-800 text-sm text-gray-400 rounded-xl"
                >
                  Dismiss
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-500 text-white rounded-xl text-sm font-semibold shadow shadow-indigo-500/20"
                >
                  Forge Goal
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
