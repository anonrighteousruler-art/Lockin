import { useState, ReactNode } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface RoutineStepProps {
  id: string;
  title: string;
  time: string;
  children: ReactNode;
  isCompleted: boolean;
  onComplete: () => void;
  persona: "cade" | "morgan";
  key?: string | number;
}

export function RoutineStep({
  id,
  title,
  time,
  children,
  isCompleted,
  onComplete,
  persona,
}: RoutineStepProps) {
  const [isOpen, setIsOpen] = useState(false);

  const accentColor = persona === "cade" ? "text-red-400" : "text-emerald-400";
  const borderColor = persona === "cade" ? "border-red-500/30" : "border-emerald-500/30";
  const checkBg = persona === "cade" ? "bg-red-500" : "bg-emerald-500";
  const glassBg = persona === "cade" ? "bg-red-950/20" : "bg-emerald-950/20";

  return (
    <div
      className={cn(
        "mb-3 overflow-hidden rounded-xl glass-panel transition-all duration-300",
        isCompleted
          ? `${borderColor} ${glassBg} shadow-[0_0_15px_rgba(0,0,0,0.5)]`
          : "border-white/10 hover:border-white/20"
      )}
    >
      <div
        className="flex cursor-pointer items-center gap-4 p-4"
        onClick={() => setIsOpen(!isOpen)}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            onComplete();
          }}
          className={cn(
            "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
            isCompleted
              ? `${checkBg} border-transparent text-black shadow-[0_0_10px_currentColor]`
              : "border-white/30 bg-black/20 hover:border-white/50"
          )}
        >
          {isCompleted && <Check className="h-4 w-4" strokeWidth={3} />}
        </button>

        <div className="flex-1 min-w-0">
          <h3 className={cn("text-base font-semibold leading-tight text-white transition-opacity", isCompleted && "opacity-60")}>
            {title}
          </h3>
          <p className="mt-0.5 text-xs text-zinc-400">{time}</p>
        </div>

        <ChevronRight
          className={cn(
            "h-5 w-5 text-zinc-400 transition-transform duration-300",
            isOpen && "rotate-90"
          )}
        />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-4 pb-4 pl-[3.25rem] text-sm text-zinc-300 leading-relaxed">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
