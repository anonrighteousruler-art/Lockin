import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Mic, Image as ImageIcon, MessageSquare, Send, Loader2, Lock } from "lucide-react";
import { GoogleGenAI, Modality } from "@google/genai";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

interface OracleProps {
  streak: number;
  persona: "cade" | "morgan";
}

export function Oracle({ streak, persona }: OracleProps) {
  const { profile } = useAuth();
  const [activeMode, setActiveMode] = useState<"text" | "audio" | "image">("text");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ role: "user" | "oracle"; content: string; type: "text" | "image" | "audio" }[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize Gemini API
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Unlock logic based on streak
  const canUseText = streak >= 1;
  const canUseAudio = streak >= 3;
  const canUseImage = streak >= 7;

  const handleSendText = async () => {
    if (!input.trim() || !canUseText) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg, type: "text" }]);
    setLoading(true);

    try {
      const systemInstruction = persona === "cade" 
        ? "You are Cade's personal AI Oracle. You are direct, focused, and help him stay locked in. You speak like a gamer and a strategist."
        : "You are Morgan's personal AI Oracle. You are calming, grounding, and help her stay centered. You speak with empathy and clarity.";

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMsg,
        config: {
          systemInstruction,
        }
      });

      setMessages(prev => [...prev, { role: "oracle", content: response.text || "I am processing your request.", type: "text" }]);
    } catch (error) {
      console.error("Oracle error:", error);
      setMessages(prev => [...prev, { role: "oracle", content: "My connection to the network is unstable. Try again.", type: "text" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!input.trim() || !canUseImage) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: `Generate image: ${userMsg}`, type: "text" }]);
    setLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { text: userMsg },
          ],
        },
      });

      let imageUrl = "";
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
          imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }

      if (imageUrl) {
        setMessages(prev => [...prev, { role: "oracle", content: imageUrl, type: "image" }]);
      } else {
        setMessages(prev => [...prev, { role: "oracle", content: "I could not visualize that.", type: "text" }]);
      }
    } catch (error) {
      console.error("Oracle error:", error);
      setMessages(prev => [...prev, { role: "oracle", content: "My visual processors are offline. Try again.", type: "text" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateAudio = async () => {
    if (!input.trim() || !canUseAudio) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: userMsg, type: "text" }]);
    setLoading(true);

    try {
      const systemInstruction = persona === "cade" 
        ? "You are Cade's AI. Respond briefly and directly."
        : "You are Morgan's AI. Respond calmly and gently.";

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `${systemInstruction} User says: ${userMsg}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: persona === "cade" ? 'Fenrir' : 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const audioUrl = `data:audio/mp3;base64,${base64Audio}`;
        setMessages(prev => [...prev, { role: "oracle", content: audioUrl, type: "audio" }]);
      } else {
        setMessages(prev => [...prev, { role: "oracle", content: "I could not speak that.", type: "text" }]);
      }
    } catch (error) {
      console.error("Oracle error:", error);
      setMessages(prev => [...prev, { role: "oracle", content: "My vocal processors are offline. Try again.", type: "text" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => {
    if (activeMode === "text") handleSendText();
    else if (activeMode === "image") handleGenerateImage();
    else if (activeMode === "audio") handleGenerateAudio();
  };

  const themeColor = persona === "cade" ? "red" : "emerald";

  const themeStyles = {
    bgLight: persona === "cade" ? "bg-red-500/10" : "bg-emerald-500/10",
    bgMedium: persona === "cade" ? "bg-red-500/20" : "bg-emerald-500/20",
    bgHover: persona === "cade" ? "hover:bg-red-500/40" : "hover:bg-emerald-500/40",
    border: persona === "cade" ? "border-red-500/30" : "border-emerald-500/30",
    borderStrong: persona === "cade" ? "border-red-500/50" : "border-emerald-500/50",
    text: persona === "cade" ? "text-red-400" : "text-emerald-400",
    textMuted: persona === "cade" ? "text-red-300" : "text-emerald-300",
    textMuted80: persona === "cade" ? "text-red-300/80" : "text-emerald-300/80",
    shadow: persona === "cade" ? "shadow-[0_0_15px_rgba(239,68,68,0.3)]" : "shadow-[0_0_15px_rgba(16,185,129,0.3)]",
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col h-[calc(100vh-140px)] glass-panel rounded-3xl overflow-hidden fiber-optic-border"
    >
      {/* Header */}
      <div className={`p-4 border-b border-white/10 ${themeStyles.bgLight} flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <div className={`h-10 w-10 rounded-full ${themeStyles.bgMedium} flex items-center justify-center border ${themeStyles.borderStrong} ${themeStyles.shadow}`}>
            <Sparkles className={`h-5 w-5 ${themeStyles.text}`} />
          </div>
          <div>
            <h2 className="font-display font-bold text-white tracking-wide">
              {persona.toUpperCase()} ORACLE
            </h2>
            <p className={`text-xs ${themeStyles.textMuted80} uppercase tracking-widest font-bold`}>
              Streak Multiplier: {streak}x
            </p>
          </div>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="flex p-2 gap-2 border-b border-white/5 bg-black/20">
        <button
          onClick={() => setActiveMode("text")}
          disabled={!canUseText}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all",
            activeMode === "text" ? `${themeStyles.bgMedium} ${themeStyles.textMuted} border ${themeStyles.border}` : "text-zinc-500 hover:bg-white/5",
            !canUseText && "opacity-50 cursor-not-allowed"
          )}
        >
          <MessageSquare className="h-4 w-4" />
          TEXT
          {!canUseText && <Lock className="h-3 w-3 ml-1" />}
        </button>
        <button
          onClick={() => setActiveMode("audio")}
          disabled={!canUseAudio}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all",
            activeMode === "audio" ? `${themeStyles.bgMedium} ${themeStyles.textMuted} border ${themeStyles.border}` : "text-zinc-500 hover:bg-white/5",
            !canUseAudio && "opacity-50 cursor-not-allowed"
          )}
        >
          <Mic className="h-4 w-4" />
          VOICE (3x)
          {!canUseAudio && <Lock className="h-3 w-3 ml-1" />}
        </button>
        <button
          onClick={() => setActiveMode("image")}
          disabled={!canUseImage}
          className={cn(
            "flex-1 flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold transition-all",
            activeMode === "image" ? `${themeStyles.bgMedium} ${themeStyles.textMuted} border ${themeStyles.border}` : "text-zinc-500 hover:bg-white/5",
            !canUseImage && "opacity-50 cursor-not-allowed"
          )}
        >
          <ImageIcon className="h-4 w-4" />
          VISION (7x)
          {!canUseImage && <Lock className="h-3 w-3 ml-1" />}
        </button>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
            <Sparkles className={`h-12 w-12 ${themeStyles.text}`} />
            <p className="text-sm text-zinc-400 max-w-[200px]">
              {streak === 0 
                ? "Complete a routine to awaken the Oracle." 
                : "The Oracle is listening. What do you seek?"}
            </p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i}
              className={cn(
                "flex",
                msg.role === "user" ? "justify-end" : "justify-start"
              )}
            >
              <div className={cn(
                "max-w-[80%] rounded-2xl p-3 text-sm",
                msg.role === "user" 
                  ? `${themeStyles.bgMedium} text-white border ${themeStyles.border} rounded-tr-sm` 
                  : "bg-white/10 text-zinc-200 border border-white/10 rounded-tl-sm"
              )}>
                {msg.type === "text" ? (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                ) : msg.type === "image" ? (
                  <img src={msg.content} alt="Generated" className="rounded-xl w-full h-auto" referrerPolicy="no-referrer" />
                ) : (
                  <audio controls src={msg.content} className="w-full max-w-[200px]" />
                )}
              </div>
            </motion.div>
          ))
        )}
        {loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-white/10 border border-white/10 rounded-2xl rounded-tl-sm p-3">
              <Loader2 className={`h-5 w-5 animate-spin ${themeStyles.text}`} />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-white/10 bg-black/40">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={activeMode === "image" ? "Describe a vision..." : "Ask the Oracle..."}
            disabled={loading || (activeMode === "text" && !canUseText) || (activeMode === "image" && !canUseImage) || (activeMode === "audio" && !canUseAudio)}
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className={`h-11 w-11 rounded-xl ${themeStyles.bgMedium} flex items-center justify-center ${themeStyles.text} border ${themeStyles.borderStrong} ${themeStyles.bgHover} transition-all disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
