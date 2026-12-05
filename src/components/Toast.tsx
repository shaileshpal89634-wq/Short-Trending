import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CheckCircle2, AlertCircle, Info, Coins } from 'lucide-react';

export interface ToastMessage {
  id: string;
  text: string;
  type?: 'success' | 'coin' | 'error' | 'info';
}

interface ToastProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const Toast: React.FC<ToastProps> = ({ toasts }) => {
  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-2 pointer-events-none w-full max-w-xs px-4">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 20, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.9 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-2.5 rounded-full shadow-2xl backdrop-blur-xl border text-sm font-semibold tracking-wide ${
              t.type === 'coin'
                ? 'bg-gradient-to-r from-amber-500/90 to-yellow-400/90 text-black border-amber-300/50 shadow-[0_0_20px_rgba(245,158,11,0.4)]'
                : t.type === 'error'
                ? 'bg-rose-950/90 text-rose-100 border-rose-500/40 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
                : t.type === 'success'
                ? 'bg-[#150d24]/95 text-white border-[#ff167f]/50 shadow-[0_0_20px_rgba(255,22,127,0.35)]'
                : 'bg-[#161226]/95 text-zinc-100 border-purple-500/40 shadow-xl'
            }`}
          >
            {t.type === 'coin' && <Coins className="w-4 h-4 text-amber-900 animate-bounce" />}
            {t.type === 'success' && <Sparkles className="w-4 h-4 text-[#ff167f]" />}
            {t.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400" />}
            {t.type === 'info' && <Info className="w-4 h-4 text-cyan-400" />}
            <span>{t.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};
