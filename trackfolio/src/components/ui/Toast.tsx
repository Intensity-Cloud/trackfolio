import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useUIStore } from "../../store/uiStore";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";

export function Toast() {
  const toast = useUIStore((s) => s.toast);
  const dismissToast = useUIStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => dismissToast(), 3200);
    return () => clearTimeout(t);
  }, [toast, dismissToast]);

  const Icon = toast?.tone === "success" ? CheckCircle2 : toast?.tone === "danger" ? AlertTriangle : Info;
  const iconColor =
    toast?.tone === "success" ? "text-[color:var(--color-signal-green)]" : toast?.tone === "danger" ? "text-[color:var(--color-signal-red)]" : "text-arc";

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] pointer-events-none">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="pointer-events-auto flex items-center gap-2 bg-surface-raised border border-hairline rounded-xl px-4 py-2.5 card-shadow-hover text-sm"
          >
            <Icon size={16} className={iconColor} />
            <span className="text-ink">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
