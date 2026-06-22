import React from "react";
import { motion } from "motion/react";
import { 
  Target, 
  Flame, 
  CheckCircle2, 
  Calendar, 
  Compass, 
  TrendingUp, 
  PlusCircle, 
  AlertCircle,
  Clock,
  Sparkles
} from "lucide-react";
import { Goal, Habit, DashboardStats } from "../types";

interface DashboardProps {
  goals: Goal[];
  habits: Habit[];
  stats: DashboardStats;
  onNavigate: (tab: string) => void;
  onQuickAdd: () => void;
  onCheckInHabit: (habitId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  goals,
  habits,
  stats,
  onNavigate,
  onQuickAdd,
  onCheckInHabit,
}) => {
  const activeUncompletedGoals = goals.filter(g => !g.completed && !g.archived);
  
  // Get upcoming deadlines (sorted by closest to today)
  const sortedUpcomingDeadlines = [...goals]
    .filter(g => !g.completed && !g.archived && g.deadline)
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 3);

  // Get habits scheduled for "Today" (all active ones for simplicity, with completion check)
  const todayHabits = habits.slice(0, 4);

  // Helper to format days remaining
  const getDaysRemaining = (deadlineStr: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const deadline = new Date(deadlineStr);
    deadline.setHours(0,0,0,0);
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  // Safe checks for streak completion on "today"
  const isHabitCompletedToday = (h: Habit) => {
    const todayStr = new Date().toISOString().split("T")[0];
    return h.completedDates.includes(todayStr);
  };

  return (
    <div className="space-y-8" id="dashboard-container">
      {/* Welcome Hero Area */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-2xl glass-panel p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6"
        id="dashboard-welcome-hero"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
        <div className="absolute bottom-0 left-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl -ml-20 -mb-20 pointer-events-none" />
        
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium tracking-wider uppercase font-mono">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Empowered by GoalForge AI
          </div>
          <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight text-white">
            Forge Your <span className="gradient-text">Greatness</span>
          </h1>
          <p className="text-gray-400 max-w-xl text-sm md:text-base">
            Track milestones, sustain habits, and tap into AI-generated suggestions to transform your life into a masterfully engineered roadmap.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 relative z-10">
          <button
            onClick={onQuickAdd}
            id="quick-add-goal-btn"
            className="flex items-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium px-5 py-3 rounded-xl shadow-lg shadow-indigo-500/20 active:scale-95 transition-all text-sm cursor-pointer"
          >
            <PlusCircle className="w-5 h-5" />
            Quick Add Goal
          </button>
          <button
            onClick={() => onNavigate("ai-assistant")}
            id="ai-consult-btn"
            className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-700/80 text-indigo-300 hover:text-white border border-indigo-500/30 font-medium px-5 py-3 rounded-xl transition-all text-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Generate with AI
          </button>
        </div>
      </motion.div>

      {/* Grid of Key Productivity & Progress Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="stats-grid">
        {/* Productivity Score Card (Rings) */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="glass-panel rounded-2xl p-5 flex items-center justify-between gap-4"
        >
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-mono tracking-wider uppercase">Productivity Score</span>
            <div className="text-3xl font-display font-extrabold text-white">{stats.productivityScore}</div>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> High consistency
            </span>
          </div>
          <div className="relative w-16 h-16 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="32" cy="32" r="26" stroke="#1c1f2a" strokeWidth="5.5" fill="transparent" />
              <circle cx="32" cy="32" r="26" stroke="url(#indigoGrad)" strokeWidth="5.5" fill="transparent"
                strokeDasharray={163.3}
                strokeDashoffset={163.3 - (163.3 * stats.productivityScore) / 100}
                strokeLinecap="round" />
              <defs>
                <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute text-xs font-mono font-bold text-white">{stats.productivityScore}%</span>
          </div>
        </motion.div>

        {/* Total Goals completed summary */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="glass-panel rounded-2xl p-5 flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-mono tracking-wider uppercase">Active Goals</span>
            <div className="text-3xl font-display font-extrabold text-white">
              {stats.activeGoals} <span className="text-sm font-normal text-gray-500">/ {stats.totalGoals}</span>
            </div>
            <button 
              onClick={() => onNavigate("goals")} 
              className="text-xs text-indigo-400 hover:underline hover:text-indigo-300 text-left cursor-pointer"
            >
              Manage milestones
            </button>
          </div>
          <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
            <Target className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Habit Completion Card */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="glass-panel rounded-2xl p-5 flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-mono tracking-wider uppercase">Habit Accuracy</span>
            <div className="text-3xl font-display font-extrabold text-white">{stats.habitCompletionRate}%</div>
            <span className="text-xs text-emerald-400">Weekly Target met</span>
          </div>
          <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </motion.div>

        {/* Overall Completion Rate */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.4 }}
          className="glass-panel rounded-2xl p-5 flex items-center justify-between"
        >
          <div className="space-y-1">
            <span className="text-gray-400 text-xs font-mono tracking-wider uppercase">Completion Rate</span>
            <div className="text-3xl font-display font-extrabold text-white">{stats.goalCompletionRate}%</div>
            <span className="text-xs text-gray-500">{stats.completedGoals} goals archived</span>
          </div>
          <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
            <Flame className="w-6 h-6" />
          </div>
        </motion.div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Today's Habits & Active Goals */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Today's Habits section */}
          <div className="glass-panel rounded-2xl p-6 space-y-4" id="today-habits-section">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-display font-semibold text-white">Today's Habits</h2>
              </div>
              <button 
                onClick={() => onNavigate("habits")}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                View Check-in Registry
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {todayHabits.length === 0 ? (
                <div className="col-span-full py-8 text-center text-gray-500 text-sm">
                  No habits added yet. Link some supporting habits to your goals!
                </div>
              ) : (
                todayHabits.map((habit) => {
                  const completed = isHabitCompletedToday(habit);
                  return (
                    <motion.div
                      whileHover={{ scale: 1.01 }}
                      key={habit.id}
                      className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 cursor-pointer ${
                        completed 
                          ? "bg-emerald-500/5 border-emerald-500/20" 
                          : "bg-slate-900/40 border-slate-800 hover:border-slate-700"
                      }`}
                      onClick={() => onCheckInHabit(habit.id)}
                    >
                      <div className="space-y-1 min-w-0">
                        <h3 className={`text-sm font-medium truncate ${completed ? 'text-gray-400 line-through' : 'text-white'}`}>
                          {habit.title}
                        </h3>
                        {habit.goalTitle && (
                          <div className="text-[10px] text-indigo-400 truncate flex items-center gap-1 font-mono">
                            <Target className="w-3 h-3 text-indigo-500" /> {habit.goalTitle}
                          </div>
                        )}
                        <p className="text-gray-500 text-[11px] truncate">{habit.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right">
                          <span className="text-xs font-mono font-bold text-white flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded text-amber-400">
                            <Flame className="w-3 h-3 fill-amber-400" /> {habit.streak}d
                          </span>
                        </div>
                        <button
                          type="button"
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                            completed 
                              ? "bg-emerald-500 text-white" 
                              : "bg-slate-800 text-slate-400 hover:bg-indigo-500 hover:text-white"
                          }`}
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Goals Overview */}
          <div className="glass-panel rounded-2xl p-6 space-y-4" id="active-goals-overview">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" />
                <h2 className="text-lg font-display font-semibold text-white">Active Goal Forges</h2>
              </div>
              <button 
                onClick={() => onNavigate("goals")}
                className="text-xs font-mono text-indigo-400 hover:text-indigo-300 cursor-pointer"
              >
                Open Forge Workspace
              </button>
            </div>

            <div className="space-y-4">
              {activeUncompletedGoals.length === 0 ? (
                <div className="py-8 text-center text-gray-500 text-sm">
                  All goals completed or archived! Start forging a new objective.
                </div>
              ) : (
                activeUncompletedGoals.slice(0, 3).map((goal) => {
                  const daysLeft = getDaysRemaining(goal.deadline);
                  
                  return (
                    <div 
                      key={goal.id}
                      className="p-4 bg-slate-900/40 border border-slate-800 rounded-xl space-y-3"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <span className="text-[10px] font-mono tracking-wider bg-slate-800 px-2 py-0.5 rounded text-indigo-300 uppercase">
                            {goal.category}
                          </span>
                          <h3 className="font-semibold text-white text-sm mt-1">{goal.title}</h3>
                        </div>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                          goal.priority === "high" ? "bg-red-500/10 text-red-400" :
                          goal.priority === "medium" ? "bg-amber-500/10 text-amber-400" : "bg-emerald-500/10 text-emerald-400"
                        }`}>
                          {goal.priority}
                        </span>
                      </div>

                      {/* Progress Line */}
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-mono text-gray-400">
                          <span>Milestones progress</span>
                          <span className="text-indigo-300 font-bold">{goal.progress}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500"
                            style={{ width: `${goal.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Milestones Preview */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-gray-500">
                        <div className="flex items-center gap-1 font-mono">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{daysLeft > 0 ? `${daysLeft} days left` : daysLeft === 0 ? "Deadline Today" : "Past Deadline"}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{goal.milestones.filter(m => m.completed).length}/{goal.milestones.length} milestones complete</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Upcoming Deadlines & Insights */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Upcoming deadlines card */}
          <div className="glass-panel rounded-2xl p-6 space-y-4" id="upcoming-deadlines-section">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              <h2 className="text-lg font-display font-semibold text-white">Impending Deadlines</h2>
            </div>

            <div className="space-y-3">
              {sortedUpcomingDeadlines.length === 0 ? (
                <div className="py-4 text-center text-gray-500 text-sm">
                  No impending deadlines detected.
                </div>
              ) : (
                sortedUpcomingDeadlines.map((goal) => {
                  const daysRemaining = getDaysRemaining(goal.deadline);
                  return (
                    <div 
                      key={goal.id}
                      className="p-3 bg-slate-900/30 border border-slate-800/60 rounded-xl flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <h4 className="text-xs font-semibold text-white truncate">{goal.title}</h4>
                        <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3" /> {goal.deadline}
                        </span>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded block ${
                          daysRemaining <= 7 
                            ? "bg-red-500/10 text-red-400" 
                            : "bg-indigo-500/10 text-indigo-400"
                        }`}>
                          {daysRemaining > 0 ? `${daysRemaining}d` : "Expired"}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Stats overview panel */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-mono tracking-wider uppercase text-gray-400">Forge Ecosystem</h2>
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                <div className="text-gray-500 text-[10px] font-mono uppercase tracking-wider">Goal Strengths</div>
                <div className="text-xl font-bold font-display text-white mt-1">
                  {Math.round(goals.reduce((acc, curr) => acc + curr.progress, 0) / (goals.length || 1))}%
                </div>
              </div>
              <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-850">
                <div className="text-gray-500 text-[10px] font-mono uppercase tracking-wider">Streak High</div>
                <div className="text-xl font-bold font-display text-white mt-1">
                  {Math.max(...habits.map(h => h.bestStreak), 0)} days
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
