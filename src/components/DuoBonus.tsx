import { motion, AnimatePresence } from "motion/react";
import { Trophy, X, Sparkles, Heart } from "lucide-react";
import { useState, useEffect } from "react";
import { DUO_TIPS } from "@/data/tips";
import { cn } from "@/lib/utils";

interface DuoBonusProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DuoBonus({ isOpen, onClose }: DuoBonusProps) {
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    // Pick a tip based on the date to keep it consistent for the day
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 1000 / 60 / 60 / 24);
    setTipIndex(dayOfYear % DUO_TIPS.length);
  }, []);

  const tip = DUO_TIPS[tipIndex];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="fixed inset-x-4 top-[20%] z-[70] mx-auto max-w-sm overflow-hidden rounded-3xl glass-panel fiber-optic-border"
          >
            {/* Header */}
            <div className="relative overflow-hidden bg-gradient-to-br from-amber-500/20 to-purple-500/20 p-6 text-center border-b border-white/10">
              <button 
                onClick={onClose}
                className="absolute right-4 top-4 rounded-full bg-black/40 p-1.5 text-white/50 hover:bg-white/10 hover:text-white transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              
              <motion.div 
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", bounce: 0.5, delay: 0.2 }}
                className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_0_30px_rgba(245,158,11,0.5)]"
              >
                <Trophy className="h-8 w-8 text-black" strokeWidth={2.5} />
              </motion.div>
              
              <motion.h3 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="font-display text-3xl font-bold tracking-wide text-white drop-shadow-md"
              >
                DUO UNLOCKED
              </motion.h3>
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="mt-1 text-xs font-bold uppercase tracking-widest text-amber-300/80"
              >
                Both Routines Complete
              </motion.p>
            </div>

            {/* Content */}
            <div className="p-6 bg-black/40 backdrop-blur-md">
              <div className="mb-2 flex items-center justify-center gap-2">
                <Sparkles className="h-4 w-4 text-purple-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                  {tip.category}
                </span>
                <Sparkles className="h-4 w-4 text-purple-400" />
              </div>
              
              <h4 className="mb-3 text-center text-xl font-bold text-white drop-shadow-sm">
                {tip.title}
              </h4>
              
              <p className="text-center text-sm leading-relaxed text-zinc-300 italic">
                "{tip.content}"
              </p>

              <div className="mt-8 flex justify-center">
                <button
                  onClick={onClose}
                  className="flex items-center gap-2 rounded-xl bg-white/10 border border-white/10 px-8 py-3 text-sm font-bold tracking-wide text-white transition-all hover:bg-white/20 hover:scale-105 active:scale-95 shadow-[0_0_15px_rgba(255,255,255,0.1)]"

                >
                  <Heart className="h-4 w-4 text-red-400 fill-red-400" />
                  Got it
                </button>
              </div>
            </div>
            
            {/* Progress Bar */}
            <motion.div 
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 5, ease: "linear" }}
              className="h-1 bg-gradient-to-r from-amber-500 to-purple-500"
            />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
