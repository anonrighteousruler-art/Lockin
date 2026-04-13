import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Flame, 
  Users, 
  Moon, 
  Sun,
  Trophy,
  Gamepad2,
  LogOut,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";
import { RoutineStep } from "@/components/RoutineStep";
import { BreathingExercise } from "@/components/BreathingExercise";
import { IOSInstallPrompt } from "@/components/IOSInstallPrompt";
import { DuoBonus } from "@/components/DuoBonus";
import { LoginScreen } from "@/components/LoginScreen";
import { PersonaSelection } from "@/components/PersonaSelection";
import { Oracle } from "@/components/Oracle";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useAuth } from "@/contexts/AuthContext";
import { doc, setDoc } from "firebase/firestore";
import { db, auth, logOut } from "@/firebase";

// --- TYPES ---
type Persona = "cade" | "morgan";
type LogEntry = { date: string; streak: number; persona: Persona };

// --- DATA ---
const CADE_STEPS = [
  { id: "c1", title: "Body Check", time: "~1 min", desc: "Sit up. Slow breath. Ask: 'How am I actually doing?' Tight? Drained? Good? Just notice it." },
  { id: "c2", title: "Win of Yesterday", time: "~1 min", desc: "What is ONE thing you handled well yesterday? Even if it was small. Acknowledge it." },
  { id: "c3", title: "One Gratitude", time: "~1 min", desc: "Not generic. Specific. 'Glad I got that win.' 'Coffee hits right.' Real ones only." },
  { id: "c4", title: "Set Intent", time: "~1 min", desc: "Pick one word: Focused. Steady. Locked In. Unbothered. Or: 'No matter what happens, I will ______.'" },
  { id: "c5", title: "Affirmation", time: "~30s", desc: "Say it 3x out loud: 'I AM STEADY. I AM FOCUSED. I AM MOVING FORWARD.'" },
];

const CADE_GAMER_STEPS = [
  { id: "c0", title: "Warm Up", time: "~30s", desc: "Quick hand stretch. 3 deep breaths. Calibrate your sensors before the grind." },
  { id: "c1", title: "System Diagnostics", time: "~1 min", desc: "Run a scan. HP check. Stamina check. Any lag? Just notice it. Don't fix bugs yet." },
  { id: "c2", title: "Clip That", time: "~1 min", desc: "Review the tape. What's ONE solid play you made yesterday? Even a small W counts." },
  { id: "c3", title: "Loot Drop", time: "~1 min", desc: "Identify one buff. Coffee? A good sleep? A ranked win? Don't skip the loot." },
  { id: "c4", title: "Mission Objective", time: "~1 min", desc: "Select your class for today. Tank (Unbothered)? DPS (Focused)? Stealth (Calm)? Lock it in." },
  { id: "c5", title: "Ready Up", time: "~30s", desc: "Voice chat on (out loud): 'I AM LOCKED IN. I AM STEADY. LET'S GO.'" },
];

const MORGAN_STEPS = [
  { id: "m1", title: "Land In Body", time: "~1 min", desc: "Hands on belly. Feel it rise and fall. Three slow breaths. Just be here." },
  { id: "m2", title: "Water First", time: "~30s", desc: "Full glass. Brain needs it. Dehydration = anxiety/fog. Simplest fix." },
  { id: "m3", title: "Affirmation", time: "~1 min", desc: "Pick one: 'I am safe. I am clear.' OR 'My mind is sharp. My body is steady.' OR 'I belong in every room.'" },
  { id: "m4", title: "One Focus", time: "~1 min", desc: "What would make today feel 10% lighter? Pick ONE thing that actually matters." },
];

export default function App() {
  const { user, profile, sharedState, loading, updateProfile, updateSharedState } = useAuth();
  
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<Persona | "log" | "oracle">("cade");
  const [logs, setLogs] = useLocalStorage<LogEntry[]>("logs", []);
  
  // Routine State (reset daily)
  const [cadeRoutine, setCadeRoutine] = useLocalStorage<Record<string, boolean>>("cadeRoutine", {});
  const [morganRoutine, setMorganRoutine] = useLocalStorage<Record<string, boolean>>("morganRoutine", {});
  const [routineDate, setRoutineDate] = useLocalStorage<string>("routineDate", "");
  
  // Theme
  const [isDark, setIsDark] = useLocalStorage<boolean>("isDark", true);
  const [gamerMode, setGamerMode] = useLocalStorage<boolean>("gamerMode", false);
  
  // Bonus Modal
  const [showBonus, setShowBonus] = useState(false);

  const streak = profile?.streak || 0;
  const lastCompleted = profile?.lastCompleted || "";
  const persona = profile?.persona || "cade";

  const partnerDone = persona === "cade" 
    ? sharedState?.morganLastCompleted === new Date().toDateString()
    : sharedState?.cadeLastCompleted === new Date().toDateString();

  // Set initial tab based on persona
  useEffect(() => {
    if (profile?.persona) {
      setActiveTab(profile.persona);
    }
  }, [profile?.persona]);

  // --- EFFECTS ---
  useEffect(() => {
    const today = new Date().toDateString();
    
    // Reset routine if new day
    if (routineDate !== today) {
      setCadeRoutine({});
      setMorganRoutine({});
      setRoutineDate(today);
      setShowBonus(false);
    }
  }, [routineDate, lastCompleted]);

  // Check for bonus unlock
  useEffect(() => {
    const today = new Date().toDateString();
    const isDoneToday = lastCompleted === today;
    
    if (isDoneToday && partnerDone) {
      const bonusKey = `bonus_seen_${today}`;
      const hasSeenBonus = sessionStorage.getItem(bonusKey);
      
      if (!hasSeenBonus) {
        setShowBonus(true);
        sessionStorage.setItem(bonusKey, "true");
        if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
      }
    }
  }, [lastCompleted, partnerDone]);

  // --- HANDLERS ---
  const toggleStep = (id: string, persona: Persona) => {
    if (persona === "cade") {
      setCadeRoutine(prev => ({ ...prev, [id]: !prev[id] }));
    } else {
      setMorganRoutine(prev => ({ ...prev, [id]: !prev[id] }));
    }
  };

  const isRoutineComplete = (persona: Persona) => {
    const steps = persona === "cade" 
      ? (gamerMode ? CADE_GAMER_STEPS : CADE_STEPS)
      : MORGAN_STEPS;
    const routine = persona === "cade" ? cadeRoutine : morganRoutine;
    return steps.every(s => routine[s.id]);
  };

  const handleCompleteDay = (persona: Persona) => {
    const today = new Date().toDateString();
    
    if (lastCompleted === today) {
      alert("You've already logged today! Come back tomorrow.");
      return;
    }

    // Streak Logic
    let newStreak = streak;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayString = yesterday.toDateString();

    if (lastCompleted === yesterdayString) {
      newStreak += 1;
    } else if (lastCompleted !== today) {
      newStreak = 1;
    }

    updateProfile({
      streak: newStreak,
      lastCompleted: today
    });

    if (persona === "cade") {
      updateSharedState({ cadeLastCompleted: today });
    } else {
      updateSharedState({ morganLastCompleted: today });
    }
    
    setLogs(prev => [{ date: new Date().toLocaleDateString(), streak: newStreak, persona }, ...prev]);
    
    // Write to Firestore
    if (user) {
      const logId = `${user.uid}_${today.replace(/\s+/g, '_')}`;
      setDoc(doc(db, "logs", logId), {
        userId: user.uid,
        persona: persona,
        date: today,
        streak: newStreak
      }).catch(console.error);
    }
    
    if (navigator.vibrate) navigator.vibrate(200);
  };

  const getProgress = (persona: Persona) => {
    const steps = persona === "cade" 
      ? (gamerMode ? CADE_GAMER_STEPS : CADE_STEPS)
      : MORGAN_STEPS;
    const routine = persona === "cade" ? cadeRoutine : morganRoutine;
    const completed = steps.filter(s => routine[s.id]).length;
    return (completed / steps.length) * 100;
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black/40 backdrop-blur-xl">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-white border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  if (profile && !profile.persona) {
    return <PersonaSelection />;
  }

  const todayStr = new Date().toDateString();
  const isDoneToday = lastCompleted === todayStr;

  // --- RENDER ---
  return (
    <div className={cn(
      "min-h-screen font-sans transition-colors duration-300",
      isDark ? "bg-black/40 text-zinc-100" : "bg-white/40 text-zinc-900"
    )}>
      {/* HEADER */}
      <header className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-xl",
        isDark ? "border-white/10 bg-black/60" : "border-zinc-200 bg-white/60"
      )}>
        <div className="mx-auto flex max-w-md items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg font-bold shadow-[0_0_15px_rgba(255,255,255,0.2)]",
              activeTab === "cade" ? "bg-red-500 text-white" : 
              activeTab === "morgan" ? "bg-emerald-500 text-white" : "bg-zinc-500 text-white"
            )}>
              LI
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-white drop-shadow-md">LOCK IN</span>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab("oracle")}
              className="flex items-center gap-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/50 px-3 py-1 text-xs font-bold text-indigo-300 backdrop-blur-md shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:bg-indigo-500/30 transition-all"
            >
              <Sparkles className="h-3.5 w-3.5" />
              ORACLE
            </button>
            <div className="flex items-center gap-1.5 rounded-full bg-black/40 border border-white/10 px-3 py-1 text-xs font-medium text-zinc-300 backdrop-blur-md">
              <Flame className={cn("h-3.5 w-3.5", streak > 0 ? "text-orange-500 fill-orange-500" : "text-zinc-500")} />
              <span>{streak}</span>
            </div>
            <button 
              onClick={logOut}
              className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* TABS */}
        <div className="mx-auto flex max-w-md border-t border-white/10">
          <button
            onClick={() => setActiveTab("cade")}
            className={cn(
              "flex-1 py-3 text-center text-sm font-bold tracking-wide transition-colors relative",
              activeTab === "cade" ? "text-red-400" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            CADE
            {activeTab === "cade" && (
              <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("morgan")}
            className={cn(
              "flex-1 py-3 text-center text-sm font-bold tracking-wide transition-colors relative",
              activeTab === "morgan" ? "text-emerald-400" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            MORGAN
            {activeTab === "morgan" && (
              <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
            )}
          </button>
          <button
            onClick={() => setActiveTab("log")}
            className={cn(
              "flex-1 py-3 text-center text-sm font-bold tracking-wide transition-colors relative",
              activeTab === "log" ? "text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
            )}
          >
            LOG
            {activeTab === "log" && (
              <motion.div layoutId="tab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-zinc-400 shadow-[0_0_10px_rgba(161,161,170,0.8)]" />
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-md p-4 pb-24">
        <IOSInstallPrompt />
        <DuoBonus isOpen={showBonus} onClose={() => setShowBonus(false)} />
        <AnimatePresence mode="wait">
          {activeTab === "cade" && (
            <motion.div
              key="cade"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1 glass-panel p-4 rounded-2xl">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-display tracking-wide font-bold text-white drop-shadow-md">
                    {gamerMode ? "DAILY QUEST" : "MORNING PROTOCOL"}
                  </h2>
                  <button
                    onClick={() => setGamerMode(!gamerMode)}
                    className={cn(
                      "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold tracking-wide transition-all border",
                      gamerMode 
                        ? "bg-red-500/20 text-red-400 border-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.3)]" 
                        : "bg-black/40 text-zinc-400 border-white/10 hover:text-zinc-200"
                    )}
                  >
                    <Gamepad2 className="h-3.5 w-3.5" />
                    {gamerMode ? "GAMER MODE ON" : "GAMER MODE"}
                  </button>
                </div>
                <p className="text-sm text-zinc-400">
                  {gamerMode ? "Complete objectives to gain XP." : "Keep it short. Keep it real."}
                </p>
              </div>

              {gamerMode && (
                <div className="relative h-3 w-full overflow-hidden rounded-full bg-black/60 border border-white/10 shadow-inner">
                  <motion.div 
                    className="absolute inset-y-0 left-0 bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${getProgress("cade")}%` }}
                    transition={{ type: "spring", bounce: 0, duration: 0.5 }}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.2)_50%,transparent_100%)] opacity-40 mix-blend-overlay" />
                </div>
              )}

              <div className="space-y-3">
                {(gamerMode ? CADE_GAMER_STEPS : CADE_STEPS).map((step) => (
                  <RoutineStep
                    key={step.id}
                    id={step.id}
                    title={step.title}
                    time={step.time}
                    persona="cade"
                    isCompleted={cadeRoutine[step.id] || false}
                    onComplete={() => toggleStep(step.id, "cade")}
                  >
                    {step.desc}
                  </RoutineStep>
                ))}
              </div>

              <BreathingExercise persona="cade" type="box" />

              <div className="pt-4">
                <button
                  onClick={() => handleCompleteDay("cade")}
                  disabled={!isRoutineComplete("cade") || isDoneToday}
                  className={cn(
                    "w-full rounded-xl py-4 font-bold tracking-wide transition-all duration-300 fiber-optic-border",
                    isDoneToday
                      ? "bg-black/40 text-zinc-500 border border-white/10"
                      : isRoutineComplete("cade")
                      ? "bg-red-500 text-white shadow-[0_0_20px_rgba(239,68,68,0.5)] hover:bg-red-600 hover:scale-[1.02] active:scale-[0.98]"
                      : "bg-black/40 text-zinc-500 border border-white/10 opacity-50"
                  )}
                >
                  {isDoneToday ? "LOCKED IN FOR TODAY" : "DONE FOR TODAY"}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "morgan" && (
            <motion.div
              key="morgan"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="space-y-1 glass-panel p-4 rounded-2xl">
                <h2 className="text-2xl font-display tracking-wide font-bold text-white drop-shadow-md">MORNING RESET</h2>
                <p className="text-sm text-zinc-400">Gentle start. No pressure.</p>
              </div>

              <div className="space-y-3">
                {MORGAN_STEPS.map((step) => (
                  <RoutineStep
                    key={step.id}
                    id={step.id}
                    title={step.title}
                    time={step.time}
                    persona="morgan"
                    isCompleted={morganRoutine[step.id] || false}
                    onComplete={() => toggleStep(step.id, "morgan")}
                  >
                    {step.desc}
                  </RoutineStep>
                ))}
              </div>

              <BreathingExercise persona="morgan" type="4-6" />

              <div className="pt-4">
                <button
                  onClick={() => handleCompleteDay("morgan")}
                  disabled={!isRoutineComplete("morgan") || isDoneToday}
                  className={cn(
                    "w-full rounded-xl py-4 font-bold tracking-wide transition-all duration-300 fiber-optic-border",
                    isDoneToday
                      ? "bg-black/40 text-zinc-500 border border-white/10"
                      : isRoutineComplete("morgan")
                      ? "bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)] hover:bg-emerald-600 hover:scale-[1.02] active:scale-[0.98]"
                      : "bg-black/40 text-zinc-500 border border-white/10 opacity-50"
                  )}
                >
                  {isDoneToday ? "LOCKED IN FOR TODAY" : "DONE FOR TODAY"}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === "oracle" && (
            <motion.div
              key="oracle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Oracle streak={streak} persona={profile?.persona || "cade"} />
            </motion.div>
          )}

          {activeTab === "log" && (
            <motion.div
              key="log"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="glass-panel rounded-2xl p-6 text-center relative">
                <Trophy className="mx-auto mb-3 h-8 w-8 text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]" />
                <h3 className="text-xl font-display font-bold tracking-wide text-white">CURRENT STREAK</h3>
                <p className="mt-2 text-4xl font-bold text-white drop-shadow-md">{streak} <span className="text-xl text-zinc-400">days</span></p>
                
                {/* Dev Mode Buttons for Trial Run */}
                <div className="absolute top-4 right-4 flex flex-col gap-2">
                  <button
                    onClick={() => updateProfile({ streak: streak + 1 })}
                    className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors"
                  >
                    Dev: +1
                  </button>
                  <button
                    onClick={() => updateProfile({ streak: 0 })}
                    className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors"
                  >
                    Dev: Reset
                  </button>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-zinc-400" />
                    <span className="text-sm font-medium text-zinc-200">Partner finished today</span>
                  </div>
                  <div className={cn(
                    "h-6 w-11 rounded-full transition-colors relative",
                    partnerDone ? "bg-emerald-500" : "bg-zinc-700"
                  )}>
                    <div className={cn(
                      "absolute top-1 left-1 h-4 w-4 rounded-full bg-white transition-transform",
                      partnerDone ? "translate-x-5" : "translate-x-0"
                    )} />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-semibold text-zinc-300 px-2">Recent Logs</h3>
                {logs.length === 0 ? (
                  <p className="text-sm text-zinc-500 px-2">No logs yet. Start your streak today.</p>
                ) : (
                  logs.map((log, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl glass-panel p-4">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "h-2 w-2 rounded-full shadow-[0_0_8px_currentColor]",
                          log.persona === "cade" ? "bg-red-500 text-red-500" : "bg-emerald-500 text-emerald-500"
                        )} />
                        <span className="text-sm font-medium text-white">{log.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                        <Flame className="h-3 w-3 text-orange-500" />
                        Day {log.streak}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
