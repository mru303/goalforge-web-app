import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Target, 
  Trash2, 
  Archive, 
  Plus, 
  CheckSquare, 
  Square, 
  Award,
  Calendar, 
  Flame, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle,
  Edit2,
  Sparkles,
  Link
} from "lucide-react";
import { Goal, Milestone, Habit } from "../types";

interface GoalManagerProps {
  goals: Goal[];
  habits: Habit[];
  onAddGoal: (goal: Omit<Goal, 'id' | 'progress' | 'createdAt'>) => void;
  onUpdateGoal: (goalId: string, updates: Partial<Goal>) => void;
  onDeleteGoal: (goalId: string) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onAddMilestone: (goalId: string, title: string) => void;
  onNavigate: (tab: string) => void;
}

const CATEGORIES = [
  "Development",
  "Career",
  "Health & Fitness",
  "Learning",
  "Finance",
  "Lifestyle",
  "Hobbies"
];

export const GoalManager: React.FC<GoalManagerProps> = ({
  goals,
  habits,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  onToggleMilestone,
  onAddMilestone,
  onNavigate,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [expandedGoalId, setExpandedGoalId] = useState<string | null>(null);
  
  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [rawMilestonesText, setRawMilestonesText] = useState("");

  // Edit Mode state
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editPriority, setEditPriority] = useState<'low' | 'medium' | 'high'>('medium');

  // Input state for adding milestones individually on existing goals
  const [newMilestoneTitle, setNewMilestoneTitle] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;

    // Split raw milestone text by comma/newline
    const milestonesList: Omit<Milestone, 'id'>[] = rawMilestonesText
      .split(/[\n,]+/)
      .map(m => m.trim())
      .filter(m => m.length > 0)
      .map(title => ({
        title,
        completed: false
      }));

    onAddGoal({
      title,
      description,
      category,
      deadline,
      priority,
      archived: false,
      completed: false,
      milestones: milestonesList as Milestone[] // ID gets hydrated in App state
    });

    // Reset Form
    setTitle("");
    setDescription("");
    setCategory(CATEGORIES[0]);
    setDeadline("");
    setPriority("medium");
    setRawMilestonesText("");
    setShowAddForm(false);
  };

  const handleStartEdit = (goal: Goal) => {
    setEditingGoalId(goal.id);
    setEditTitle(goal.title);
    setEditDesc(goal.description);
    setEditDeadline(goal.deadline);
    setEditPriority(goal.priority);
  };

  const handleSaveEdit = (goalId: string) => {
    onUpdateGoal(goalId, {
      title: editTitle,
      description: editDesc,
      deadline: editDeadline,
      priority: editPriority
    });
    setEditingGoalId(null);
  };

  const toggleExpand = (goalId: string) => {
    setExpandedGoalId(expandedGoalId === goalId ? null : goalId);
  };

  const getDaysLeft = (deadlineStr: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const dl = new Date(deadlineStr);
    dl.setHours(0,0,0,0);
    const diff = dl.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "Development": return "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
      case "Career": return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
      case "Health & Fitness": return "bg-rose-500/10 text-rose-400 border border-rose-500/20";
      case "Learning": return "bg-amber-500/10 text-amber-400 border border-amber-500/20";
      case "Finance": return "bg-teal-500/10 text-teal-400 border border-teal-500/20";
      case "Lifestyle": return "bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20";
      default: return "bg-slate-500/10 text-slate-400 border border-slate-50 border-slate-700";
    }
  };

  return (
    <div className="space-y-8" id="goal-manager-view">
      
      {/* Header action panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Target className="w-6 h-6 text-indigo-400" />
            Goal Forge Workspace
          </h1>
          <p className="text-gray-400 text-sm">Create objectives, lock in structural milestones, and track long term achievements.</p>
        </div>
        
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium px-4 py-2.5 rounded-xl transition-all cursor-pointer self-start sm:self-auto"
        >
          {showAddForm ? "Cancel Creation" : "Forge New Goal"}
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
            className="overflow-hidden bg-slate-900/60 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl glass-panel relative z-20"
          >
            <h3 className="text-sm font-mono tracking-wider text-indigo-400 uppercase">Initialize Goal Blueprint</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5 col-span-full">
                <label className="text-xs text-gray-400 font-mono">Goal Statement *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Become a Fluent Flutter & Dart Developer"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2.5 rounded-xl text-white placeholder-gray-600 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5 col-span-full">
                <label className="text-xs text-gray-400 font-mono">Detailed Intent / Description</label>
                <textarea
                  placeholder="Outline your deeper motivations or standard guidelines..."
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className="w-full h-20 bg-slate-950/80 border border-slate-850 px-4 py-2.5 rounded-xl text-white placeholder-gray-600 text-sm focus:border-indigo-500 focus:outline-none resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-mono">Category Directory</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2.5 rounded-xl text-white text-sm focus:border-indigo-500 focus:outline-none"
                >
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-mono">Target Deadline *</label>
                <input
                  type="date"
                  required
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2.5 rounded-xl text-white text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-mono">Priority Class</label>
                <div className="flex gap-2">
                  {(['low', 'medium', 'high'] as const).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex-1 py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                        priority === p 
                          ? p === 'high' ? "bg-red-500/10 text-red-400 border-red-500/50" :
                            p === 'medium' ? "bg-amber-500/10 text-amber-400 border-amber-500/50" :
                            "bg-emerald-500/10 text-emerald-400 border-emerald-500/50"
                          : "bg-slate-950 border-slate-850 text-gray-500 hover:text-white hover:bg-slate-900"
                      }`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-mono flex items-center justify-between">
                  <span>Initial Milestones (Separated by enters or commas)</span>
                  <span className="text-purple-400 text-[10px] flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> Breakable by AI
                  </span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Master Widgets Basics, Complete State, Build Portfolio App"
                  value={rawMilestonesText}
                  onChange={e => setRawMilestonesText(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-850 px-4 py-2.5 rounded-xl text-white placeholder-gray-600 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 rounded-xl bg-transparent hover:bg-slate-800 text-gray-400 text-sm font-medium transition-all"
              >
                Dismiss
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium transition-all"
              >
                Apply Blueprint
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Grid of Dynamic Goal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="goals-list-grid">
        {goals.length === 0 ? (
          <div className="col-span-full py-16 text-center glass-panel rounded-2xl border border-dashed border-slate-850 text-gray-500">
            <Target className="w-12 h-12 text-gray-700 mx-auto mb-3" />
            <h4 className="font-semibold text-white">No Goal Forges Created</h4>
            <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">Start by writing a target manually, or tap our generative assistant to break down an ambition instantly!</p>
            <button
              onClick={() => onNavigate("ai-assistant")}
              className="mt-4 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono rounded-lg hover:bg-indigo-500 hover:text-white transition-all cursor-pointer"
            >
              Consult GoalForge AI
            </button>
          </div>
        ) : (
          goals.map((goal) => {
            const daysLeft = getDaysLeft(goal.deadline);
            const isCompleted = goal.completed;
            const supportingHabitsCount = habits.filter(h => h.goalId === goal.id).length;

            return (
              <motion.div
                layout
                key={goal.id}
                className={`rounded-2xl border transition-all relative flex flex-col justify-between ${
                  isCompleted 
                    ? "bg-emerald-950/10 border-emerald-950/40 opacity-75"
                    : "bg-slate-900/40 border-slate-850 hover:bg-slate-900/60"
                }`}
                id={`goal-card-${goal.id}`}
              >
                
                {/* Upper Details Block */}
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex space-x-2">
                      <span className={`text-[10px] font-mono py-0.5 px-2.5 rounded-full ${getCategoryColor(goal.category)}`}>
                        {goal.category}
                      </span>
                      <span className={`text-[10px] font-mono py-0.5 px-2.5 rounded-full uppercase font-bold ${
                        goal.priority === 'high' ? "bg-red-500/10 text-red-400 border border-red-500/20" :
                        goal.priority === 'medium' ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" :
                        "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      }`}>
                        {goal.priority}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleStartEdit(goal)}
                        className="p-1.5 rounded bg-slate-800/80 hover:bg-slate-700 text-gray-400 hover:text-white transition-all cursor-pointer"
                        title="Edit details"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onUpdateGoal(goal.id, { completed: !goal.completed })}
                        className={`p-1.5 rounded transition-all cursor-pointer ${
                          isCompleted
                            ? "bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30"
                            : "bg-slate-800/80 hover:bg-slate-700 text-gray-400 hover:text-white"
                        }`}
                        title={isCompleted ? "Mark active" : "Mark completed"}
                      >
                        <Award className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteGoal(goal.id)}
                        className="p-1.5 rounded bg-slate-800/80 hover:bg-red-950 hover:text-red-400 text-gray-400 transition-all cursor-pointer"
                        title="Delete Goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Title and Description */}
                  {editingGoalId === goal.id ? (
                    <div className="space-y-2 bg-slate-950 p-3 rounded-xl border border-slate-800 z-10">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={e => setEditTitle(e.target.value)}
                        className="w-full bg-slate-900 px-3 py-1.5 text-xs text-white border border-slate-800 rounded focus:outline-none"
                      />
                      <textarea
                        value={editDesc}
                        onChange={e => setEditDesc(e.target.value)}
                        className="w-full bg-slate-900 px-3 py-1.5 text-xs text-white border border-slate-800 rounded focus:outline-none h-12"
                      />
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={editDeadline}
                          onChange={e => setEditDeadline(e.target.value)}
                          className="bg-slate-900 px-2 py-1 text-[10px] text-white border border-slate-800 rounded focus:outline-none flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(goal.id)}
                          className="px-2.5 py-1 bg-indigo-500 text-white rounded text-[10px] hover:bg-indigo-600 cursor-pointer"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <h3 className={`font-semibold text-white text-base ${isCompleted ? 'line-through text-gray-500' : ''}`}>
                        {goal.title}
                      </h3>
                      <p className="text-gray-400 text-xs leading-relaxed">{goal.description}</p>
                    </div>
                  )}

                  {/* Progress Slider */}
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between items-center text-xs font-mono">
                      <span className="text-gray-400">Completion</span>
                      <span className="text-indigo-400 font-bold">{goal.progress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-indigo-500 via-indigo-400 to-purple-500 transition-all duration-500"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Lower Action bar & Milestone Drawer Toggle */}
                <div className="border-t border-slate-850 px-6 py-4 flex flex-col gap-4 bg-slate-950/20 rounded-b-2xl">
                  <div className="flex items-center justify-between text-xs text-gray-500 font-mono">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{daysLeft > 0 ? `${daysLeft} days left` : daysLeft === 0 ? "Deadline Today" : "Expired"}</span>
                    </span>
                    <span className="flex items-center gap-1 text-gray-400 focus:underline">
                      <Link className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{supportingHabitsCount} supportive habits</span>
                    </span>
                  </div>

                  <button
                    onClick={() => toggleExpand(goal.id)}
                    className="w-full py-1 bg-slate-900/30 hover:bg-slate-900/70 border border-slate-800/80 hover:border-slate-800 text-xs font-mono font-medium rounded-lg text-gray-400 hover:text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>{expandedGoalId === goal.id ? "Hide Milestones" : `Check Milestones (${goal.milestones.filter(m => m.completed).length}/${goal.milestones.length})`}</span>
                    {expandedGoalId === goal.id ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>

                  {/* Expanded Milestone Section */}
                  <AnimatePresence>
                    {expandedGoalId === goal.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden space-y-3 pt-2"
                      >
                        <div className="h-[1px] bg-slate-800" />
                        <h4 className="text-xs font-mono text-gray-400 uppercase tracking-wide">Goal Milestones</h4>
                        
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {goal.milestones.map((m) => (
                            <div 
                              key={m.id}
                              className="flex items-center justify-between gap-3 p-2 bg-slate-900/70 rounded-lg border border-slate-950 hover:border-slate-850"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <button
                                  type="button"
                                  onClick={() => onToggleMilestone(goal.id, m.id)}
                                  className="text-gray-400 hover:text-white transition-all cursor-pointer shrink-0"
                                >
                                  {m.completed ? (
                                    <CheckSquare className="w-4 h-4 text-emerald-400 fill-emerald-500/10" />
                                  ) : (
                                    <Square className="w-4 h-4 text-slate-700 hover:border-indigo-500" />
                                  )}
                                </button>
                                <span className={`text-xs truncate ${m.completed ? 'text-gray-500 line-through' : 'text-gray-300'}`}>
                                  {m.title}
                                </span>
                              </div>
                              {m.completedDate && (
                                <span className="text-[9px] font-mono text-slate-500 shrink-0">Done {m.completedDate}</span>
                              )}
                            </div>
                          ))}
                        </div>

                        {/* Quick Add Individual Milestone */}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Add milestones..."
                            value={newMilestoneTitle}
                            onChange={(e) => setNewMilestoneTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && newMilestoneTitle.trim()) {
                                onAddMilestone(goal.id, newMilestoneTitle.trim());
                                setNewMilestoneTitle("");
                              }
                            }}
                            className="bg-slate-950 border border-slate-850 px-3 py-1 text-xs text-white placeholder-gray-600 rounded-lg focus:outline-none flex-1"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newMilestoneTitle.trim()) {
                                onAddMilestone(goal.id, newMilestoneTitle.trim());
                                setNewMilestoneTitle("");
                              }
                            }}
                            className="px-3 bg-slate-850 hover:bg-indigo-500 hover:text-white border border-slate-800 text-xs text-gray-300 rounded-lg cursor-pointer"
                          >
                            Add
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

              </motion.div>
            );
          })
        )}
      </div>

    </div>
  );
};
