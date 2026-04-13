import { useAuth } from "@/contexts/AuthContext";
import { User, Gamepad2 } from "lucide-react";

export function PersonaSelection() {
  const { setPersona } = useAuth();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-black/40 backdrop-blur-xl p-4 text-center">
      <div className="glass-panel p-8 rounded-3xl max-w-sm w-full fiber-optic-border">
        <h2 className="mb-2 font-display text-3xl font-bold tracking-wide text-white">WHO ARE YOU?</h2>
        <p className="mb-8 text-sm text-zinc-400">Select your profile to continue.</p>
        
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setPersona("cade")}
            className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-red-950/30 border border-red-500/30 p-6 transition-all hover:bg-red-900/40 hover:scale-105 active:scale-95"
          >
            <Gamepad2 className="h-8 w-8 text-red-400" />
            <span className="font-bold text-red-100 tracking-wide">CADE</span>
          </button>
          
          <button
            onClick={() => setPersona("morgan")}
            className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/30 p-6 transition-all hover:bg-emerald-900/40 hover:scale-105 active:scale-95"
          >
            <User className="h-8 w-8 text-emerald-400" />
            <span className="font-bold text-emerald-100 tracking-wide">MORGAN</span>
          </button>
        </div>
      </div>
    </div>
  );
}
