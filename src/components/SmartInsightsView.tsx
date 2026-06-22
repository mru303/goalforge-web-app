import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  HelpCircle, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  Zap, 
  RefreshCw,
  Compass,
  ArrowRight
} from "lucide-react";
import { SmartInsight, Goal, Habit } from "../types";

interface SmartInsightsViewProps {
  insights: SmartInsight[];
  goals: Goal[];
  habits: Habit[];
  onUpdateInsights: (newInsights: SmartInsight[]) => void;
}

export const SmartInsightsView: React.FC<SmartInsightsViewProps> = ({
  insights,
  goals,
  habits,
  onUpdateInsights,
}) => {
  const [loading, setLoading] = useState(false);
  const [errorString, setErrorString] = useState<string | null>(null);

  const handleFetchInsights = async () => {
    setLoading(true);
    setErrorString(null);

    try {
      const response = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals, habits })
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with GoalForge Express Server.");
      }

      const data = await response.json();
      if (data.insights) {
        onUpdateInsights(data.insights);
      }
    } catch (err: any) {
      console.error(err);
      setErrorString(err?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (type: 'success' | 'warning' | 'info') => {
    switch (type) {
      case "success":
        return <CheckCircle2 className="w-5 h-5 text-emerald-400 stroke-[2px]" />;
      case "warning":
        return <AlertTriangle className="w-5 h-5 text-amber-400 stroke-[2px]" />;
      case "info":
      default:
        return <Info className="w-5 h-5 text-indigo-400 stroke-[2px]" />;
    }
  };

  const getInsightBg = (type: 'success' | 'warning' | 'info') => {
    switch (type) {
      case "success":
        return "bg-emerald-950/10 border-emerald-500/25 text-emerald-300";
      case "warning":
        return "bg-amber-950/10 border-amber-500/25 text-amber-300";
      case "info":
      default:
        return "bg-indigo-950/10 border-indigo-500/25 text-indigo-300";
    }
  };

  return (
    <div className="space-y-8" id="smart-insights-container">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <Compass className="w-6 h-6 text-indigo-400" />
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Coach Insights Engine</h1>
            <p className="text-gray-400 text-sm">Generate smart AI productivity insights based on your specific historical check-ins.</p>
          </div>
        </div>

        <button
          onClick={handleFetchInsights}
          disabled={loading}
          className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-indigo-400 hover:text-white border border-indigo-500/30 font-medium px-4 py-2.5 rounded-xl transition-all disabled:opacity-50 cursor-pointer self-start sm:self-auto"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4 text-indigo-400" />
          )}
          Recalculate Insights
        </button>
      </div>

      {loading && (
        <div className="glass-panel rounded-2xl p-12 text-center flex flex-col items-center justify-center space-y-4">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
          <p className="text-white text-sm font-semibold font-display">Analyzing directories and logging matrices...</p>
          <p className="text-gray-500 text-xs font-mono">Re-generating diagnostic tips via server-side Gemini 3.5 API</p>
        </div>
      )}

      {errorString && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-100 text-sm">
          <strong>Insight Connection Issue:</strong> {errorString}
        </div>
      )}

      {/* Grid displays */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="insights-grid-list">
          {insights.length === 0 ? (
            <div className="py-12 text-center col-span-full border border-dashed border-slate-900 rounded-2xl text-gray-500">
              <Compass className="w-12 h-12 text-gray-700 mx-auto mb-3" />
              <h4 className="font-semibold text-white">No Insight Profiles Found</h4>
              <p className="text-sm text-gray-500 mt-1 max-w-xs mx-auto">Click Recalculate Insights to query Gemini about your performance trends!</p>
            </div>
          ) : (
            insights.map((insight, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.1 }}
                key={idx}
                className={`p-6 border rounded-2xl ${getInsightBg(insight.type)} flex gap-4`}
              >
                <div className="p-3 bg-slate-950/40 rounded-xl max-h-12 flex items-center justify-center border border-white/5 shrink-0">
                  {getInsightIcon(insight.type)}
                </div>

                <div className="space-y-1.5 min-w-0">
                  <h3 className="font-semibold text-white text-base font-display">{insight.text}</h3>
                  <p className="text-gray-300 text-xs leading-relaxed">{insight.details}</p>
                  
                  <div className="pt-2 text-[10px] font-mono flex items-center gap-1 uppercase tracking-wide opacity-80">
                    <span>Target Directive</span> <ArrowRight className="w-3.5 h-3.5" /> <span>Active coaching advice</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

    </div>
  );
};
