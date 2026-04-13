import { signInWithGoogle } from "@/firebase";
import { LogIn } from "lucide-react";

export function LoginScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black/40 backdrop-blur-xl p-4 text-center">
      <div className="glass-panel p-8 rounded-3xl max-w-sm w-full fiber-optic-border">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 shadow-[0_0_30px_rgba(255,255,255,0.2)]">
          <span className="font-display text-3xl font-bold tracking-tight text-white">LI</span>
        </div>
        <h1 className="mb-2 font-display text-3xl font-bold tracking-wide text-white">LOCK IN</h1>
        <p className="mb-8 text-sm text-zinc-400">Sync your routine. Track your streak. Level up together.</p>
        
        <button
          onClick={signInWithGoogle}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-bold text-black transition-transform hover:scale-105 active:scale-95"
        >
          <LogIn className="h-5 w-5" />
          Continue with Google
        </button>
      </div>
    </div>
  );
}
