import React, { useState } from "react";
import { 
  Calendar as CalendarIcon, 
  ChevronLeft, 
  ChevronRight, 
  Flag, 
  CheckCircle2, 
  Clock, 
  HelpCircle,
  Gem,
  Flame
} from "lucide-react";
import { Goal, Habit } from "../types";

interface CalendarViewProps {
  goals: Goal[];
  habits: HabitsType[];
}

type HabitsType = Habit;

export const CalendarView: React.FC<CalendarViewProps> = ({ goals, habits }) => {
  // Simple month state tracker
  const [currentDate, setCurrentDate] = useState(new Date());

  const currentYear = currentDate.getFullYear();
  const currentMonthIdx = currentDate.getMonth();

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonthIdx - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentYear, currentMonthIdx + 1, 1));
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper date calculations
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay(); // 0 is Sunday, etc.
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonthIdx);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonthIdx);

  // Generate complete days list
  const daysArray = Array.from({ length: daysInMonth }, (_, idx) => idx + 1);
  const emptyPrecedingBoxes = Array.from({ length: firstDay }, (_, idx) => idx);

  // Match items to precise dates
  const getDayItems = (day: number) => {
    // Format YYYY-MM-DD
    const mStr = String(currentMonthIdx + 1).padStart(2, '0');
    const dStr = String(day).padStart(2, '0');
    const dateQuery = `${currentYear}-${mStr}-${dStr}`;

    // Target Goals with deadline matching this date
    const matchedDeadlines = goals.filter(g => g.deadline === dateQuery);

    // Target Habits checked in on this date
    const matchedHabits = habits.filter(h => h.completedDates.includes(dateQuery));

    // Target Milestones completed on this date
    const matchedMilestones: { goalTitle: string, milestoneTitle: string }[] = [];
    goals.forEach(g => {
      g.milestones.forEach(m => {
        if (m.completed && m.completedDate === dateQuery) {
          matchedMilestones.push({
            goalTitle: g.title,
            milestoneTitle: m.title
          });
        }
      });
    });

    return {
      dateQuery,
      matchedDeadlines,
      matchedHabits,
      matchedMilestones
    };
  };

  return (
    <div className="space-y-6" id="calendar-workspace">
      
      {/* Header Month Switch Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-6 h-6 text-indigo-400" />
          <div>
            <h1 className="text-2xl font-display font-bold text-white">Registry Calendar</h1>
            <p className="text-gray-400 text-sm">Visualize project deadlines, milestone executions, and systemic habit checkboxes.</p>
          </div>
        </div>

        {/* Month Controllers */}
        <div className="flex items-center gap-3 bg-slate-900 border border-slate-800 p-1.5 rounded-xl self-start sm:self-auto">
          <button
            onClick={handlePrevMonth}
            className="p-1.5 hover:bg-slate-800 text-gray-400 hover:text-white rounded-lg transition-all cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-mono font-bold text-white px-3 select-none">
            {monthNames[currentMonthIdx]} {currentYear}
          </span>
          <button
            onClick={handleNextMonth}
            className="p-1.5 hover:bg-slate-800 text-gray-400 hover:text-white rounded-lg transition-all cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Grid of Days of the week header */}
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-mono font-bold text-slate-500 uppercase tracking-widest pb-1 border-b border-slate-850">
        <div>Sun</div>
        <div>Mon</div>
        <div>Tue</div>
        <div>Wed</div>
        <div>Thu</div>
        <div>Fri</div>
        <div>Sat</div>
      </div>

      {/* Calendar Boxes Grid */}
      <div className="grid grid-cols-7 gap-2" id="calendar-grid-boxes">
        {/* Preceding filler empty boxes */}
        {emptyPrecedingBoxes.map((idx) => (
          <div 
            key={`empty-${idx}`} 
            className="bg-slate-950/10 border border-transparent h-24 rounded-xl opacity-20"
          />
        ))}

        {/* Real days of current month */}
        {daysArray.map((day) => {
          const { dateQuery, matchedDeadlines, matchedHabits, matchedMilestones } = getDayItems(day);
          const hasEvents = matchedDeadlines.length > 0 || matchedHabits.length > 0 || matchedMilestones.length > 0;
          const isToday = new Date().toISOString().split("T")[0] === dateQuery;

          return (
            <div
              key={`day-${day}`}
              className={`h-28 sm:h-32 border p-2 rounded-xl flex flex-col justify-between overflow-hidden transition-all ${
                isToday 
                  ? "bg-slate-900 border-indigo-500/60 shadow shadow-indigo-500/5" 
                  : "bg-slate-900/30 border-slate-800 hover:bg-slate-900/50 hover:border-slate-700"
              }`}
            >
              {/* Day Number Header */}
              <div className="flex items-center justify-between">
                <span className={`text-[11px] font-mono font-bold ${
                  isToday ? "text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded-md" : "text-gray-400"
                }`}>
                  {day}
                </span>
                
                {/* Micro badge indicator */}
                {matchedDeadlines.length > 0 && (
                  <Flag className="w-3 h-3 text-red-400 fill-red-400/20" title="Goal Deadline Today" />
                )}
              </div>

              {/* Day Events stack (Micro display scrollable) */}
              <div className="space-y-1 overflow-y-auto max-h-16 scrollbar-hide pr-0.5 pt-1 flex-1">
                {/* 1. Goal Deadlines */}
                {matchedDeadlines.map((g) => (
                  <div 
                    key={g.id}
                    className="text-[9px] font-sans px-1.5 py-0.5 bg-red-950/40 border border-red-900/40 rounded text-red-400 truncate"
                    title={`Deadline: ${g.title}`}
                  >
                    🎯 {g.title}
                  </div>
                ))}

                {/* 2. Milestones completed */}
                {matchedMilestones.map((m, idx) => (
                  <div 
                    key={idx}
                    className="text-[9px] font-sans px-1.5 py-0.5 bg-emerald-950/40 border border-emerald-900/40 rounded text-emerald-400 truncate"
                    title={`Milestone Finished: ${m.milestoneTitle} (on ${m.goalTitle})`}
                  >
                    💎 {m.milestoneTitle}
                  </div>
                ))}

                {/* 3. Habits marked done */}
                {matchedHabits.map((h) => (
                  <div 
                    key={h.id}
                    className="text-[9px] font-sans px-1.5 py-0.5 bg-indigo-950/30 border border-indigo-900/20 rounded text-slate-300 truncate"
                    title={`Habit Checkin: ${h.title}`}
                  >
                    ⚡ {h.title}
                  </div>
                ))}
              </div>

              {/* Event check flag */}
              {hasEvents && (
                <div className="h-1 w-full bg-indigo-500/20 rounded-full mt-1 overflow-hidden shrink-0">
                  <div className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500" style={{ width: "100%" }} />
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
