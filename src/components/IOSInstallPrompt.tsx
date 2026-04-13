import { useState, useEffect } from "react";
import { Share, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useLocalStorage } from "@/hooks/use-local-storage";

export function IOSInstallPrompt() {
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [hasSeenPrompt, setHasSeenPrompt] = useLocalStorage<boolean>("hasSeenIOSPrompt", false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Detect if already installed (standalone mode)
    const isInStandaloneMode = 
      ('standalone' in window.navigator && (window.navigator as any).standalone) || 
      window.matchMedia('(display-mode: standalone)').matches;
    
    setIsStandalone(isInStandaloneMode);

    // Show prompt if iOS, not standalone, and haven't seen it yet
    if (isIosDevice && !isInStandaloneMode && !hasSeenPrompt) {
      // Small delay to let the app load first
      const timer = setTimeout(() => setIsOpen(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [hasSeenPrompt]);

  const handleDismiss = () => {
    setIsOpen(false);
    setHasSeenPrompt(true);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-[100] p-4 pb-8"
        >
          <div className="relative mx-auto max-w-md overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/95 p-6 shadow-2xl backdrop-blur-xl">
            <button 
              onClick={handleDismiss}
              className="absolute right-4 top-4 text-zinc-500 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-2xl font-bold text-black">
                LI
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-white">Install Lock In</h3>
                <p className="text-xs text-zinc-400">Add to Home Screen for the best experience</p>
              </div>
            </div>

            <div className="space-y-3 text-sm text-zinc-300">
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold">1</span>
                <span>Tap the <Share className="mx-1 inline h-4 w-4" /> Share button below</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold">2</span>
                <span>Scroll down and tap <strong>Add to Home Screen</strong></span>
              </div>
            </div>
            
            <div className="mt-6 flex justify-center">
               <div className="h-1 w-12 rounded-full bg-zinc-700/50" />
            </div>
            
            {/* Pointing arrow at the bottom center (approximate location of share button on Safari) */}
            <div className="absolute bottom-[-8px] left-1/2 -translate-x-1/2 rotate-45 border-b border-r border-white/10 bg-zinc-900 p-2" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
