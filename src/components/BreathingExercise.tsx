import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { Play, Square, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreathingExerciseProps {
  type: "box" | "4-6";
  persona: "cade" | "morgan";
}

export function BreathingExercise({ type, persona }: BreathingExerciseProps) {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [count, setCount] = useState(4);
  const [rounds, setRounds] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const accentColor = persona === "cade" ? "text-red-400" : "text-emerald-400";
  const ringColor = persona === "cade" ? "border-red-500/40" : "border-emerald-500/40";
  const glowColor = persona === "cade" ? "shadow-[0_0_30px_rgba(239,68,68,0.4)]" : "shadow-[0_0_30px_rgba(16,185,129,0.4)]";
  const btnBg = persona === "cade" ? "bg-red-500/20 text-red-300 hover:bg-red-500/30" : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30";

  const config = {
    box: { inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
    "4-6": { inhale: 4, hold1: 0, exhale: 6, hold2: 0 },
  };

  const currentConfig = config[type];

  useEffect(() => {
    if (!isActive) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    let tick = 0;
    let currentPhaseIdx = 0;
    const phases = type === "box" 
      ? ["inhale", "hold", "exhale", "hold"] 
      : ["inhale", "exhale"];
    
    const phaseDurations = type === "box"
      ? [4, 4, 4, 4]
      : [4, 6];

    setPhase(phases[0] as any);
    setCount(phaseDurations[0]);

    timerRef.current = setInterval(() => {
      tick++;
      const duration = phaseDurations[currentPhaseIdx];
      
      if (tick >= duration) {
        tick = 0;
        currentPhaseIdx = (currentPhaseIdx + 1) % phases.length;
        setPhase(phases[currentPhaseIdx] as any);
        setCount(phaseDurations[currentPhaseIdx]);
        
        if (currentPhaseIdx === 0) {
          setRounds(r => r + 1);
        }
      } else {
        setCount(duration - tick);
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, type]);

  const toggle = () => setIsActive(!isActive);
  const reset = () => {
    setIsActive(false);
    setRounds(0);
    setCount(4);
    setPhase("inhale");
  };

  return (
    <div className="mt-4 rounded-xl glass-panel p-6 text-center">
      <h4 className={cn("mb-1 font-display text-lg tracking-wide", accentColor)}>
        {type === "box" ? "BOX BREATHING" : "4-6 RELAX BREATH"}
      </h4>
      <p className="mb-6 text-xs text-zinc-400">
        {type === "box" 
          ? "Inhale 4 • Hold 4 • Exhale 4 • Hold 4" 
          : "Inhale 4 • Exhale 6 (Activates calm system)"}
      </p>

      <div className="relative mx-auto mb-6 flex h-40 w-40 items-center justify-center">
        <motion.div
          animate={{
            scale: isActive 
              ? phase === "inhale" ? 1.2 : phase === "exhale" ? 0.8 : 1.2
              : 1,
            opacity: isActive ? 1 : 0.5,
          }}
          transition={{ duration: isActive ? (phase === "inhale" ? 4 : phase === "exhale" ? (type === "box" ? 4 : 6) : 0) : 0.5, ease: "linear" }}
          className={cn(
            "absolute inset-0 rounded-full border-4",
            ringColor,
            isActive && glowColor
          )}
        />
        <div className="relative z-10 flex flex-col items-center">
          <span className={cn("text-4xl font-bold drop-shadow-lg", accentColor)}>
            {isActive ? count : "Start"}
          </span>
          <span className="text-xs font-medium uppercase tracking-widest text-zinc-300 drop-shadow-md">
            {isActive ? phase : "Ready"}
          </span>
        </div>
      </div>

      <div className="flex justify-center gap-3">
        <button
          onClick={toggle}
          className={cn(
            "flex items-center gap-2 rounded-lg px-6 py-2 text-sm font-medium transition-colors backdrop-blur-md border border-white/10",
            isActive ? btnBg : "bg-white/10 text-white hover:bg-white/20"
          )}
        >
          {isActive ? <Square className="h-4 w-4" fill="currentColor" /> : <Play className="h-4 w-4" fill="currentColor" />}
          {isActive ? "Stop" : "Begin"}
        </button>
        {rounds > 0 && (
          <button
            onClick={reset}
            className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/20 backdrop-blur-md border border-white/10"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        )}
      </div>
      {rounds > 0 && (
        <p className="mt-4 text-xs text-zinc-400">
          {rounds} round{rounds !== 1 ? "s" : ""} completed
        </p>
      )}
    </div>
  );
}
