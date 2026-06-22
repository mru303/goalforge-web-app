import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Target, 
  Flame, 
  Map, 
  Calendar, 
  CheckCircle2, 
  Zap, 
  RefreshCw, 
  Check, 
  Compass, 
  HelpCircle,
  HelpCircleIcon
} from "lucide-react";
import { Goal, Milestone, Habit } from "../types";

interface AIAssistantProps {
  onImportGoal: (goal: Omit<Goal, 'id' | 'progress' | 'createdAt'>, habit?: Omit<Habit, 'id' | 'completedDates' | 'streak' | 'bestStreak'>) => void;
  onNavigate: (tab: string) => void;
}

interface AIResponse {
  milestones: string[];
  recommendedHabits: { title: string; description: string }[];
  suggestedTimeline: string;
  learningRoadmap: string[];
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ onImportGoal, onNavigate }) => {
  const [goalQuery, setGoalQuery] = useState("");
  const [category, setCategory] = useState("Development");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [errorString, setErrorString] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AIResponse | null>(null);
  const [imported, setImported] = useState(false);

  const loaderSteps = [
    "Consulting GoalForge Generative Sages...",
    "Engineering sequential milestone stages...",
    "Calibrating high-accuracy action habits...",
    "Forging dynamic learning roadmaps...",
    "Pruning final productivity blueprint..."
  ];

  const handleAISuggestions = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalQuery.trim()) return;

    setLoading(true);
    setImported(false);
    setErrorString(null);
    setAiResult(null);

    // Periodic step updater to make loading feel rich and premium
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loaderSteps.length);
    }, 1800);

    try {
      const response = await fetch("/api/ai/breakdown", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goalTitle: goalQuery, category })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to communicate with GoalForge Express Backend.");
      }

      const data = await response.json();
      setAiResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorString(err?.message || "Something went wrong.");
    } finally {
      clearInterval(stepInterval);
      setLoading(false);
    }
  };

  const handleImport = () => {
    if (!aiResult) return;

    // Build standard Goal structure
    const targetMilestones: Omit<Milestone, 'id'>[] = aiResult.milestones.map(m => ({
      title: m,
      completed: false
    }));

    const deadlineValue = new Date();
    // Add 60 days standard timeline or parse weeks
    deadlineValue.setDate(deadlineValue.getDate() + 45);
    const deadlineString = deadlineValue.toISOString().split("T")[0];

    const firstHabit = aiResult.recommendedHabits?.[0];

    onImportGoal({
      title: goalQuery,
      description: `Forged via AI Assistant. Estimated Timeline: ${aiResult.suggestedTimeline}`,
      category,
      deadline: deadlineString,
      priority: "medium",
      archived: false,
      completed: false,
      milestones: targetMilestones as Milestone[]
    }, firstHabit ? {
      title: firstHabit.title,
      description: firstHabit.description,
      category
    } : undefined);

    setImported(true);
    setTimeout(() => {
      onNavigate("goals");
    }, 1200);
  };

  return (
    <div className="space-y-8" id="ai-assistant-container">
      
      {/* Header description */}
      <div className="flex items-center gap-2">
        <Sparkles className="w-6 h-6 text-indigo-400" />
        <div>
          <h1 className="text-2xl font-display font-bold text-white">AI Generative Forge</h1>
          <p className="text-gray-400 text-sm">Input a high-level vision and watch our AI instantly layout milestones, habit loops, and learning maps.</p>
        </div>
      </div>

      {/* Input Query Bar Form */}
      <form onSubmit={handleAISuggestions} className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-mono tracking-widest text-indigo-400 uppercase">Input Vision Description</h3>
        
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              required
              placeholder="e.g., Become a Fluent Flutter Developer & build production apps"
              value={goalQuery}
              onChange={e => setGoalQuery(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-850 px-4 py-3 rounded-xl text-white placeholder-gray-600 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="w-full md:w-56">
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-850 px-4 py-3 rounded-xl text-white text-sm focus:border-indigo-500 focus:outline-none"
            >
              <option value="Development">Development</option>
              <option value="Career">Career</option>
              <option value="Health & Fitness">Health & Fitness</option>
              <option value="Learning">Learning</option>
              <option value="Finance">Finance</option>
              <option value="Lifestyle">Lifestyle</option>
              <option value="Hobbies">Hobbies</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 text-white font-medium px-6 py-2 rounded-xl transition-all h-full self-stretch md:self-auto cursor-pointer"
          >
            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5 text-indigo-200" />}
            Forge Protocol
          </button>
        </div>
      </form>

      {/* Loading Block */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4"
          >
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 border-4 border-slate-800 rounded-full" />
              <div className="absolute inset-0 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <Sparkles className="absolute inset-0 m-auto text-indigo-400 w-6 h-6 animate-pulse" />
            </div>
            
            <p className="text-white font-semibold text-base font-display">{loaderSteps[loadingStep]}</p>
            <p className="text-gray-500 text-xs font-mono">Powered by Google Gemini 3.5 AI Engine</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Dialog */}
      {errorString && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-400 text-sm">
          <p><strong>Error Generating Breakdown:</strong> {errorString}</p>
        </div>
      )}

      {/* Successful Response Block */}
      <AnimatePresence>
        {aiResult && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
            id="ai-result-display"
          >
            {/* Header Result Action Box */}
            <div className="glass-panel-glow rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-indigo-400 uppercase">Interactive Schema Render</span>
                <h2 className="font-bold text-white text-lg font-display">Forging Plan Complete</h2>
                <p className="text-gray-400 text-xs">Review the blueprints. Click import to load them into your local dashboard directories immediately.</p>
              </div>

              <button
                onClick={handleImport}
                disabled={imported}
                className={`flex items-center gap-2 rounded-xl px-5 py-3 text-xs font-mono font-bold transition-all cursor-pointer ${
                  imported 
                    ? "bg-emerald-500 text-white" 
                    : "bg-indigo-500 hover:bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                }`}
              >
                {imported ? <Check className="w-4 h-4" /> : <Zap className="w-4 h-4 fill-indigo-200" />}
                {imported ? "IMPORTED TO DIRECTORY!" : "FORGE INTO MY DASHBOARD"}
              </button>
            </div>

            {/* Structured details blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Box 1: Timeline & Sequential Milestones */}
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-white tracking-wide flex items-center gap-2 font-display">
                    <Target className="w-4 h-4 text-indigo-400" /> Sequential Milestones & Estimated Timeline
                  </span>
                  <div className="bg-indigo-500/10 border border-indigo-500/30 px-3 py-1 rounded text-xs font-mono text-indigo-300">
                    <Calendar className="w-3.5 h-3.5 inline mr-1 text-indigo-400" /> {aiResult.suggestedTimeline}
                  </div>
                </div>

                <div className="space-y-2">
                  {aiResult.milestones.map((m, idx) => (
                    <div 
                      key={idx}
                      className="flex items-center gap-2 p-3 bg-slate-950/40 rounded-xl border border-slate-850"
                    >
                      <span className="font-mono text-xs font-bold text-indigo-400 w-5 text-right bg-indigo-500/10 py-0.5 rounded mr-1">0{idx + 1}</span>
                      <span className="text-xs text-gray-300 font-medium">{m}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 2: Recommended supportive habit protocol */}
              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <span className="text-sm font-semibold text-white tracking-wide flex items-center gap-2 font-display">
                  <Flame className="w-4 h-4 text-amber-500" /> Atomic Habit Protocol
                </span>

                <div className="space-y-3">
                  {aiResult.recommendedHabits?.map((h, idx) => (
                    <div 
                      key={idx}
                      className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl"
                    >
                      <div className="flex items-center justify-between gap-3 pb-2 border-b border-slate-850/50">
                        <h4 className="font-semibold text-white text-xs flex items-center gap-1.5 font-display text-indigo-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" /> {h.title}
                        </h4>
                        <span className="text-[10px] font-mono bg-amber-500/10 text-amber-500 px-2 rounded-full font-bold">DAILY</span>
                      </div>
                      <p className="text-gray-400 text-xs mt-2 leading-relaxed">{h.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Box 3: Roadmap (Phased learning roadmap) */}
              <div className="glass-panel rounded-2xl p-6 space-y-4 md:col-span-2">
                <span className="text-sm font-semibold text-white tracking-wide flex items-center gap-2 font-display">
                  <Map className="w-4 h-4 text-purple-400" /> Step-By-Step Roadmap Phases
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                  {aiResult.learningRoadmap.map((stage, idx) => (
                    <div 
                      key={idx}
                      className="p-4 bg-slate-950/40 border border-slate-850 rounded-xl space-y-2 relative overflow-hidden"
                    >
                      <div className="text-[10px] text-purple-400 font-mono font-bold uppercase">Phase 0{idx+1}</div>
                      <p className="text-xs text-gray-300 leading-relaxed">{stage}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
