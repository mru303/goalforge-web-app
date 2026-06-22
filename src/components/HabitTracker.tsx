import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Flame, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Calendar, 
  Award, 
  Target, 
  BookOpen, 
  Zap, 
  Sparkles,
  RefreshCw
} from "lucide-react";
import { Habit, Goal } from "../types";
import { getRelativeDate } from "../data";

interface HabitTrackerProps {
  habits: Habit[];
  goals: Goal[];
  onAddHabit: (habit: Omit<Habit, 'id' | 'completedDates' | 'streak' | 'bestStreak'>) => void;
  onCheckInHabit: (habitId: string, dateStr?: string) => void;
  onDeleteHabit: (habitId: string) => void;
}

export const HabitTracker: React.FC<HabitTrackerProps> = ({
  habits,
  goals,
  onAddHabit,
  onCheckInHabit,
  onDeleteHabit,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Development");
  const [goalId, setGoalId] = useState("");

  // Habit filter state
  const [selectedFilter, setSelectedFilter] = useState<string>("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    // Resolve cached goalTitle from chosen goalId
    const targetGoal = goals.find(g => g.id === goalId);
    
    onAddHabit({
      title,
      description,
      category: targetGoal ? targetGoal.category : category,
      goalId: goalId ? goalId : undefined,
      goalTitle: targetGoal ? targetGoal.title : undefined,
    });

    setTitle("");
    setDescription("");
    setGoalId("");
    setShowAddForm(false);
  };

  // Generate date strings for the past 7 days (Monday - Sunday or past 7 days starting with today)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });
    const dayNum = d.getDate();
    const dateStr = d.toISOString().split("T")[0];
    return { dayName, dayNum, dateStr, isToday: i === 0 };
  }).reverse(); // chronological order week view

  const countWeeklyAccuracy = (habit: Habit) => {
    const dates7 = last7Days.map(d => d.dateStr);
    const completedInPast7 = habit.completedDates.filter(d => dates7.includes(d)).length;
    return Math.round((completedInPast7 / 7) * 100);
  };

  const isCompletedOnDate = (habit: Habit, dateStr: string) => {
    return habit.completedDates.includes(dateStr);
  };

  const filteredHabits = habits.filter(h => {
    if (selectedFilter === "all") return true;
    return h.category === selectedFilter;
  });

  const categoriesInHabits = ["all", ...Array.from(new Set(habits.map(h => h.category)))];

  return (
    <div className="space-y-8" id="habit-tracker-container">
      
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Flame className="w-6 h-6 text-indigo-400" />
            Atomic Habit Tracker
          </h1>
          <p className="text-gray-400 text-sm">Build consistency with daily checks, streak monitors, and goal connections.</p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium px-4 py-2.5 rounded-xl transition-all cursor-pointer self-start sm:self-auto"
        >
          {showAddForm ? "Close Form" : "Establish Habit"}
          <Plus className="w-5 h-5" />
        </button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="overflow-hidden bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl glass-panel relative z-10"
          >
            <h3 className="text-sm font-mono tracking-wider text-indigo-400 uppercase">Construct Habit Protocol</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-mono">Habit Trigger / Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 15 pages of philosophy books"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2 text-sm text-white placeholder-gray-600 rounded-xl focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400 font-mono">Associate with Goal Forge (Optional)</label>
                <select
                  value={goalId}
                  onChange={e => setGoalId(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none rounded-xl"
                >
                  <option value="">-- Let this be an independent habit --</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id}>{g.title} ({g.category})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 col-span-full">
                <label className="text-xs text-gray-400 font-mono">Action details / Brief notes</label>
                <input
                  type="text"
                  placeholder="Write a tiny description, trigger window, or setup criteria..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2 text-sm text-white placeholder-gray-600 rounded-xl focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {!goalId && (
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-mono">Backup Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2 text-sm text-white focus:outline-none rounded-xl"
                  >
                    <option value="Development">Development</option>
                    <option value="Career">Career</option>
                    <option value="Health & Fitness">Health & Fitness</option>
                    <option value="Learning">Learning</option>
                    <option value="Finance">Finance</option>
                    <option value="Lifestyle">Lifestyle</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl bg-transparent hover:bg-slate-800 text-gray-400 text-sm font-medium transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium transition-all"
              >
                Forging Protocol
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Categories Horizontal Tabs */}
      <div className="flex flex-wrap gap-2 items-center" id="habits-category-filter">
        <span className="text-xs font-mono text-gray-500 uppercase tracking-widest mr-2">Filter Category:</span>
        {categoriesInHabits.map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all uppercase cursor-pointer border ${
              selectedFilter === cat 
                ? "bg-slate-800 text-white border-indigo-500/45 shadow" 
                : "bg-slate-900/30 text-gray-400 border-slate-800 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main habits schedule dashboard table */}
      <div className="space-y-6" id="habits-grid-list">
        {filteredHabits.length === 0 ? (
          <div className="py-12 text-center glass-panel rounded-2xl border border-dashed border-slate-850 text-gray-500">
            <Flame className="w-12 h-12 text-gray-700 mx-auto mb-3" />
            <h4 className="font-semibold text-white">No Supportive Habits Configured</h4>
            <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">Link supportive repetitive habits or daily routines to start gaining streaks!</p>
          </div>
        ) : (
          filteredHabits.map((habit) => {
            const accuracy = countWeeklyAccuracy(habit);

            return (
              <motion.div
                layout
                key={habit.id}
                className="glass-panel rounded-2xl p-6 border border-slate-850 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
                id={`habit-card-${habit.id}`}
              >
                
                {/* Information Block - Left */}
                <div className="space-y-2 lg:max-w-md">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono tracking-wide bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded uppercase">
                      {habit.category}
                    </span>
                    {habit.goalTitle && (
                      <span className="text-[9px] font-mono tracking-wide text-gray-400 flex items-center gap-0.5 max-w-xs truncate">
                        <Target className="w-3.5 h-3.5 text-indigo-400 shrink-0" /> {habit.goalTitle}
                      </span>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-white text-base leading-tight">{habit.title}</h3>
                    <p className="text-gray-400 text-xs mt-0.5">{habit.description}</p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-gray-500">
                    <span className="flex items-center gap-1">
                      <Flame className="w-4 h-4 text-amber-500 fill-amber-500/10" />
                      Current Streak: <strong className="text-amber-400">{habit.streak} days</strong>
                    </span>
                    <span>Best: <strong className="text-gray-300">{habit.bestStreak}d</strong></span>
                  </div>
                </div>

                {/* Week Check-In Calendar View - Center */}
                <div className="space-y-2">
                  <span className="text-slate-500 text-[10px] font-mono tracking-wider uppercase">Weekly Registry Check-In</span>
                  <div className="flex items-center gap-2 sm:gap-3">
                    {last7Days.map((day) => {
                      const completed = isCompletedOnDate(habit, day.dateStr);

                      return (
                        <div 
                          key={day.dateStr} 
                          className="flex flex-col items-center gap-1.5"
                        >
                          <span className="text-[10px] font-mono text-gray-500">{day.dayName}</span>
                          <button
                            type="button"
                            onClick={() => onCheckInHabit(habit.id, day.dateStr)}
                            className={`w-9 h-9 sm:w-11 sm:h-11 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer border ${
                              completed 
                                ? "bg-emerald-500/20 border-emerald-500/55 text-emerald-400 shadow shadow-emerald-500/5" 
                                : day.isToday 
                                  ? "bg-slate-950 hover:bg-slate-900 border-indigo-500/40 text-indigo-300" 
                                  : "bg-slate-950 hover:bg-slate-900 border-slate-850 hover:border-slate-800 text-slate-500"
                            }`}
                            title={`Toggle check-in for ${day.dateStr}`}
                          >
                            <span className="text-xs font-semibold">{day.dayNum}</span>
                            {completed && <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-0.5" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right Analytics Summary Ring */}
                <div className="flex items-center gap-5 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-850 pt-4 lg:pt-0 lg:pl-6">
                  
                  <div className="space-y-1 text-left lg:text-right">
                    <span className="text-slate-500 text-[10px] font-mono tracking-wider uppercase block">Efficiency Rate</span>
                    <div className="text-2xl font-bold font-display text-white">{accuracy}%</div>
                    <span className="text-[10px] text-gray-500">Completed 7 days</span>
                  </div>

                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="24" cy="24" r="18" stroke="#141721" strokeWidth="4" fill="transparent" />
                      <circle cx="24" cy="24" r="18" stroke="#10b981" strokeWidth="4" fill="transparent"
                        strokeDasharray={113}
                        strokeDashoffset={113 - (113 * accuracy) / 100}
                        strokeLinecap="round" />
                    </svg>
                    <span className="absolute text-[9px] font-mono font-semibold text-emerald-400">{accuracy}%</span>
                  </div>

                  <button
                    onClick={() => onDeleteHabit(habit.id)}
                    className="p-2 bg-slate-950 hover:bg-red-950 border border-slate-850 text-gray-500 hover:text-red-400 rounded-xl transition-all cursor-pointer self-center"
                    title="Delete habit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                </div>

              </motion.div>
            );
          })
        )}
      </div>

    </div>
  );
};
