import React from "react";
import { motion } from "motion/react";
import { 
  Award, 
  Flame, 
  Target, 
  CheckCircle2, 
  Crown, 
  Sparkles, 
  ShieldAlert,
  Compass,
  Milestone
} from "lucide-react";
import { Achievement } from "../types";

interface AchievementsProps {
  achievements: Achievement[];
}

export const Achievements: React.FC<AchievementsProps> = ({ achievements }) => {
  const unlockedCount = achievements.filter(a => a.unlocked).length;

  // Icon mapper helper
  const renderBadgeIcon = (iconName: string, unlocked: boolean) => {
    const className = `w-8 h-8 ${unlocked ? "text-amber-400 stroke-[2px]" : "text-gray-600"}`;
    switch (iconName) {
      case "Target": return <Target className={className} />;
      case "Flame": return <Flame className={className} />;
      case "Milestone": return <Milestone className={className} />;
      case "Award": return <Award className={className} />;
      case "Crown": return <Crown className={className} />;
      default: return <Award className={className} />;
    }
  };

  return (
    <div className="space-y-8" id="achievements-gallery">
      
      {/* Header and locked/unlocked progress bar */}
      <div className="relative overflow-hidden rounded-2xl glass-panel p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl -mr-12 -mt-12 pointer-events-none" />
        
        <div className="space-y-1.5 relative z-10">
          <div className="flex items-center gap-2 text-amber-400 text-sm font-medium tracking-wider uppercase font-mono">
            <Sparkles className="w-4 h-4 text-amber-500" />
            Trophy Room & Badges
          </div>
          <h1 className="text-2xl font-display font-bold text-white">Unlock Achievements</h1>
          <p className="text-gray-400 text-sm max-w-md">Complete milestone thresholds, push systemic habit consistency levels, and forge life-altering targets to unlock badges.</p>
        </div>

        {/* Big ratio circle */}
        <div className="flex items-center gap-4 relative z-10 bg-slate-950/40 p-4 border border-slate-850 rounded-xl">
          <div className="text-center font-mono">
            <span className="text-xs text-gray-500 tracking-wider uppercase block">Unlocked</span>
            <div className="text-2xl font-bold font-display text-amber-400">{unlockedCount} / {achievements.length}</div>
          </div>
          <div className="h-10 w-[1px] bg-slate-800" />
          <div className="text-xs text-emerald-400 font-bold">
            {unlockedCount === achievements.length ? "100% Mastered" : "Forge on to unlock more"}
          </div>
        </div>
      </div>

      {/* Grid of badges */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="badges-grid">
        {achievements.map((badge, idx) => (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.08 }}
            whileHover={{ scale: 1.02 }}
            key={badge.id}
            className={`p-6 border rounded-2xl relative flex flex-col justify-between overflow-hidden transition-all ${
              badge.unlocked 
                ? "bg-gradient-to-br from-slate-900/60 to-slate-900/80 border-amber-500/20 shadow-lg shadow-amber-500/5 hover:border-amber-500/40" 
                : "bg-slate-900/20 border-slate-900 opacity-60"
            }`}
          >
            {/* Top row */}
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className={`p-3.5 rounded-2xl shrink-0 ${
                  badge.unlocked 
                    ? "bg-amber-500/10 border border-amber-500/20 text-amber-400 animate-float" 
                    : "bg-slate-950 border border-slate-850 text-gray-600"
                }`}>
                  {renderBadgeIcon(badge.icon, badge.unlocked)}
                </div>
                
                {badge.unlocked ? (
                  <span className="text-[10px] font-mono select-none bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full font-bold">
                    UNLOCKED
                  </span>
                ) : (
                  <span className="text-[10px] font-mono select-none bg-slate-950 border border-slate-850 text-slate-500 px-2.5 py-0.5 rounded-full">
                    LOCKED
                  </span>
                )}
              </div>

              {/* Title & Description */}
              <div className="space-y-1">
                <h3 className="font-semibold text-white text-base font-display">{badge.name}</h3>
                <p className="text-gray-400 text-xs leading-relaxed">{badge.description}</p>
              </div>
            </div>

            {/* Progress line */}
            <div className="space-y-1.5 pt-4 border-t border-slate-850/50 mt-4">
              <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                <span>Criteria: <strong className="text-slate-400 font-sans">{badge.criteria}</strong></span>
                <span className={badge.unlocked ? "text-amber-400 font-bold" : "text-gray-500"}>
                  {badge.progress} / {badge.maxProgress}
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    badge.unlocked 
                      ? "bg-gradient-to-r from-amber-500 to-yellow-400" 
                      : "bg-slate-800"
                  }`} 
                  style={{ width: `${Math.min(100, (badge.progress / badge.maxProgress) * 100)}%` }}
                />
              </div>
            </div>

            {/* Spark background if unlocked */}
            {badge.unlocked && (
              <div className="absolute -bottom-8 -right-8 w-16 h-16 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
            )}
          </motion.div>
        ))}
      </div>

    </div>
  );
};
