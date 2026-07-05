import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useUIStore } from "../../store/uiStore";

const COLORS = ["#f0a742", "#5b8def", "#34d399", "#a685f2", "#f26666"];

interface Piece {
  id: number;
  x: number;
  rotate: number;
  color: string;
  delay: number;
  drift: number;
  size: number;
}

function makePieces(count: number): Piece[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    rotate: Math.random() * 360,
    color: COLORS[i % COLORS.length],
    delay: Math.random() * 0.35,
    drift: (Math.random() - 0.5) * 140,
    size: 6 + Math.random() * 6,
  }));
}

export function OfferCelebration() {
  const celebrateOfferId = useUIStore((s) => s.celebrateOfferId);
  const clearCelebration = useUIStore((s) => s.clearCelebration);
  const [active, setActive] = useState(false);
  const pieces = useMemo(() => makePieces(42), [celebrateOfferId]);

  useEffect(() => {
    if (!celebrateOfferId) return;
    setActive(true);
    const t = setTimeout(() => {
      setActive(false);
      clearCelebration();
    }, 1800);
    return () => clearTimeout(t);
  }, [celebrateOfferId, clearCelebration]);

  return (
    <AnimatePresence>
      {active && (
        <div className="fixed inset-0 z-[80] pointer-events-none overflow-hidden">
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              className="absolute top-0 rounded-sm"
              style={{
                left: `${p.x}%`,
                width: p.size,
                height: p.size * 0.4,
                backgroundColor: p.color,
              }}
              initial={{ y: -20, opacity: 0, rotate: 0, x: 0 }}
              animate={{
                y: "100vh",
                x: p.drift,
                opacity: [0, 1, 1, 0],
                rotate: p.rotate,
              }}
              transition={{ duration: 1.6, delay: p.delay, ease: [0.2, 0.6, 0.4, 1] }}
            />
          ))}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.7, 1.05, 1, 1] }}
            transition={{ duration: 1.5, times: [0, 0.25, 0.7, 1] }}
          >
            <div className="bg-surface-raised border border-[color:var(--color-brass)]/40 rounded-2xl px-6 py-4 card-shadow-hover text-center">
              <div className="text-2xl font-display font-semibold text-brass">Offer! 🎉</div>
              <div className="text-xs text-ink-dim mt-1">One more milestone in the books.</div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
